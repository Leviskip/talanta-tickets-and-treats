CREATE TABLE public.ticket_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  description text,
  price_kes integer NOT NULL CHECK (price_kes > 0),
  is_active boolean NOT NULL DEFAULT true,
  max_per_order smallint NOT NULL DEFAULT 10 CHECK (max_per_order BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ticket_types_active_name_idx ON public.ticket_types (name) WHERE is_active = true;
ALTER TABLE public.ticket_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY ticket_types_public_active_read ON public.ticket_types FOR SELECT TO anon, authenticated USING (is_active = true);
GRANT SELECT ON public.ticket_types TO anon, authenticated;

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_type_id uuid NOT NULL REFERENCES public.ticket_types(id),
  ticket_name text NOT NULL,
  unit_price_kes integer NOT NULL CHECK (unit_price_kes > 0),
  quantity smallint NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  total_kes bigint NOT NULL CHECK (total_kes > 0),
  customer_name text NOT NULL CHECK (char_length(btrim(customer_name)) BETWEEN 2 AND 120),
  customer_email text NOT NULL CHECK (char_length(customer_email) BETWEEN 5 AND 254),
  customer_phone text NOT NULL CHECK (customer_phone ~ '^\+?[0-9]{10,15}$'),
  access_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  mpesa_merchant_request_id text,
  mpesa_checkout_request_id text UNIQUE,
  mpesa_receipt_code text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (total_kes = unit_price_kes::bigint * quantity::bigint)
);

CREATE INDEX orders_ticket_type_id_idx ON public.orders (ticket_type_id);
CREATE INDEX orders_payment_status_created_at_idx ON public.orders (payment_status, created_at DESC);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.orders FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_ticket_order(
  p_ticket_type_id uuid,
  p_quantity integer,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text
)
RETURNS TABLE (
  order_id uuid,
  access_token uuid,
  ticket_name text,
  unit_price_kes integer,
  quantity integer,
  total_kes bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ticket public.ticket_types%ROWTYPE;
  v_order public.orders%ROWTYPE;
BEGIN
  IF p_quantity IS NULL OR p_quantity < 1 THEN
    RAISE EXCEPTION 'Choose at least one ticket.' USING ERRCODE = '22023';
  END IF;
  IF p_customer_name IS NULL OR char_length(btrim(p_customer_name)) NOT BETWEEN 2 AND 120 THEN
    RAISE EXCEPTION 'Enter a valid customer name.' USING ERRCODE = '22023';
  END IF;
  IF p_customer_email IS NULL OR char_length(btrim(p_customer_email)) NOT BETWEEN 5 AND 254
     OR p_customer_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' THEN
    RAISE EXCEPTION 'Enter a valid email address.' USING ERRCODE = '22023';
  END IF;
  IF p_customer_phone IS NULL OR p_customer_phone !~ '^\+?[0-9]{10,15}$' THEN
    RAISE EXCEPTION 'Enter a valid phone number.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_ticket
  FROM public.ticket_types
  WHERE id = p_ticket_type_id AND is_active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This ticket option is not available.' USING ERRCODE = 'P0002';
  END IF;
  IF p_quantity > v_ticket.max_per_order THEN
    RAISE EXCEPTION 'The requested quantity is over this ticket limit.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.orders (
    ticket_type_id, ticket_name, unit_price_kes, quantity, total_kes,
    customer_name, customer_email, customer_phone
  ) VALUES (
    v_ticket.id, v_ticket.name, v_ticket.price_kes, p_quantity,
    v_ticket.price_kes::bigint * p_quantity::bigint,
    btrim(p_customer_name), lower(btrim(p_customer_email)), p_customer_phone
  ) RETURNING * INTO v_order;

  RETURN QUERY SELECT v_order.id, v_order.access_token, v_order.ticket_name,
    v_order.unit_price_kes, v_order.quantity::integer, v_order.total_kes;
END;
$$;

CREATE OR REPLACE FUNCTION public.read_ticket_order(p_order_id uuid, p_access_token uuid)
RETURNS TABLE (
  order_id uuid,
  ticket_name text,
  unit_price_kes integer,
  quantity integer,
  total_kes bigint,
  customer_name text,
  customer_email text,
  customer_phone text,
  payment_status text,
  mpesa_merchant_request_id text,
  mpesa_checkout_request_id text,
  mpesa_receipt_code text,
  paid_at timestamptz,
  created_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT o.id, o.ticket_name, o.unit_price_kes, o.quantity::integer, o.total_kes,
    o.customer_name, o.customer_email, o.customer_phone, o.payment_status,
    o.mpesa_merchant_request_id, o.mpesa_checkout_request_id,
    o.mpesa_receipt_code, o.paid_at, o.created_at
  FROM public.orders AS o
  WHERE o.id = p_order_id AND o.access_token = p_access_token
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.record_mpesa_checkout(
  p_order_id uuid,
  p_access_token uuid,
  p_merchant_request_id text,
  p_checkout_request_id text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_updated integer;
BEGIN
  IF p_merchant_request_id IS NULL OR char_length(p_merchant_request_id) > 160
     OR p_checkout_request_id IS NULL OR char_length(p_checkout_request_id) > 160 THEN
    RAISE EXCEPTION 'Invalid M-Pesa request identifiers.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.orders AS o
  SET mpesa_merchant_request_id = p_merchant_request_id,
      mpesa_checkout_request_id = p_checkout_request_id,
      updated_at = now()
  WHERE o.id = p_order_id
    AND o.access_token = p_access_token
    AND o.payment_status = 'pending'
    AND o.mpesa_checkout_request_id IS NULL;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.create_ticket_order(uuid, integer, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.read_ticket_order(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_mpesa_checkout(uuid, uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_ticket_order(uuid, integer, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.read_ticket_order(uuid, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_mpesa_checkout(uuid, uuid, text, text) TO anon, authenticated;