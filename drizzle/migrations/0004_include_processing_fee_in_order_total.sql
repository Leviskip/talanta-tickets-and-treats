ALTER TABLE public.orders DROP CONSTRAINT orders_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_check CHECK(total_kes=unit_price_kes::bigint*quantity::bigint+coalesce(processing_fee_kes,0));