import { createFileRoute, Link } from '@tanstack/react-router';
import { PublicPage, publicPageHead } from '@/components/public-page';
export const Route = createFileRoute('/faq')({ head: () => publicPageHead('Frequently asked questions', 'Plan your visit to Talanta Sports City with stadium, ticket, hospitality and matchday information.'), component: FAQ });
const groups = [
  { title: 'About the stadium', questions: [
    ['Where is the stadium located?', 'At the Jamhuri Grounds along Ngong Road in Nairobi, Kenya, about 10 kilometres west of the city’s Central Business District.'],
    ['What is the seating capacity?', 'The stadium seats 60,000 spectators. Seating configurations and available capacity may vary by event.'],
    ['When is the inauguration?', 'Tuesday, 5 January 2027, with FC Bayern Munich versus AFC Ajax Amsterdam. Gates open at 11:00 EAT; kick-off is scheduled for 20:15 EAT.'],
    ['Will stadium tours be available?', 'Guided tours and visitor experiences will be announced once arrangements are confirmed.'],
  ] },
  { title: 'Tickets and payments', questions: [
    ['How much do available tickets cost?', 'The supplied 31 December 2026 catalog lists Phase 2 tickets at KSh 15,000 and KSh 20,000. Lower-priced zones are sold out. The processing fee must be confirmed before a complete payment total can be shown.'],
    ['Can I buy tickets or receive them in this app yet?', 'Not yet. This app lets you explore available zones and calculate a ticket subtotal. Payment checkout, ticket delivery and seat reservation are not connected.'],
    ['Can I sit next to my friends?', 'You can select up to 4 tickets here. The reference site offers adjacent-seat selection, but this app does not yet assign or reserve adjacent seats.'],
    ['Can I buy tickets at the stadium?', 'The official reference states there are no physical ticket sales for the inaugural match. Purchase only through authorised channels.'],
    ['Does every child need a ticket?', 'Yes. Every attendee, including children, needs a valid paid ticket and an allocated seat. Children must be accompanied and supervised by a responsible adult.'],
  ] },
  { title: 'Plan your visit', questions: [
    ['What does No Re-entry mean?', 'Once you enter the stadium and your ticket is scanned, you cannot leave and return using the same ticket. Bring everything you need before entering.'],
    ['Can I bring food and drinks?', 'Outside food and beverages are not permitted for the inaugural match.'],
    ['Is parking available?', 'The official reference states that parking is not available at the stadium for the inaugural match.'],
    ['What should I bring?', 'Your valid event ticket and any identification required under the match entry conditions. Bring only essential belongings and allow time for security checks.'],
  ] },
  { title: 'Accessibility and hospitality', questions: [
    ['Is accessible seating on sale?', 'The supplied catalog lists 28 accessible sections as not yet on sale. Booking and assistance arrangements should be checked through official channels.'],
    ['Can I bring a wheelchair or mobility aid?', 'Yes. The reference welcomes visitors who use wheelchairs or mobility aids. Confirm designated seating, entrances and assistance arrangements before visiting.'],
    ['How do I reserve a skybox?', 'Skyboxes are sold whole and reserved by e-mail. Contact hospitality@talantasportscity.com for package options, availability, inclusions and pricing. Platinum is sold out in the supplied catalog.'],
    ['Will the match be broadcast?', 'Broadcast and streaming arrangements will be announced once confirmed. Follow official Talanta Sports City channels.'],
  ] },
];
function FAQ() {
  return <PublicPage title="Frequently asked questions" intro="Stadium information and practical guidance for Bayern Munich vs Ajax on 5 January 2027."><div className="grid gap-10 lg:grid-cols-[220px_1fr]"><nav aria-label="Question categories" className="flex flex-wrap gap-4 text-sm lg:flex-col">{groups.map(group => <a key={group.title} href={`#${group.title.toLowerCase().replaceAll(' ', '-')}`} className="text-primary underline-offset-4 hover:underline">{group.title}</a>)}</nav><div className="space-y-12">{groups.map(group => <section key={group.title} id={group.title.toLowerCase().replaceAll(' ', '-')} className="scroll-mt-6"><h2 className="display-heading mb-4 text-3xl uppercase">{group.title}</h2>{group.questions.map(([question, answer]) => <details key={question} className="border-b border-border py-5"><summary className="cursor-pointer text-sm font-semibold">{question}</summary><p className="mt-3 text-sm leading-7 text-muted-foreground">{answer}</p></details>)}</section>)}<Link to="/" hash="tickets" className="ticket-button rounded-sm">View ticket availability</Link></div></div></PublicPage>;
}
