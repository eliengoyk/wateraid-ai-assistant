export const sampleTranscripts: { title: string; text: string }[] = [
  {
    title: "Q3 Revenue Review",
    text: `Attendees: Priya (Sales), Marcus (Marketing), Dana (Finance)

Priya: Revenue peaked in August, up 22% over July. The annual-plan push we ran with a 15% discount through August 1-15 drove most of it — over 60% of new deals that month picked the annual plan.
Dana: Confirmed in the numbers. Net revenue retention also ticked up because annual plans lock customers in longer.
Marcus: We also ran a paid search campaign in August, but the spend was flat versus July, so I don't think that explains the jump on its own.
Priya: Right, the discount was the bigger lever. Question: should we make the annual discount permanent, or was this a one-off promo?
Dana: I looked at margins — a permanent 15% annual discount would cost us about $40k/quarter in margin. We discussed two alternatives: a smaller 10% permanent discount, or keeping it as a limited-time promo we run quarterly.
Decision: We're going with a limited-time quarterly promo instead of a permanent discount, because Dana's margin analysis showed a permanent discount erodes margin faster than the retention benefit offsets it.
Marcus: Open question — did the urgency of "limited time" itself help conversion, separate from the discount size? We don't have data to separate those two effects yet.
Dana: Agreed, we should A/B test discount depth vs. urgency framing next time.
Action item: Marcus to design an A/B test for the next promo window, owner Marcus, by end of next month.
Outcome: August revenue ended at $1.42M, the highest single month this fiscal year.`,
  },
  {
    title: "Engineering Productivity Retro",
    text: `Attendees: Sam (Eng Lead), Wei (Eng), Charlotte (PM)

Sam: We wanted to figure out what's actually moving our shipping velocity. Looking at the last two quarters, cycle time dropped from 6.2 days to 3.8 days average.
Wei: The big change was splitting the on-call rotation so reviewers aren't also firefighting. PRs stopped sitting for 2 days waiting on a review.
Charlotte: We also shrank ticket scope — average ticket went from "epic-sized" to something closer to a single PR. I was worried smaller tickets would mean more overhead, but it didn't.
Sam: Data backs that up: review turnaround time has the strongest correlation with cycle time of anything we tracked, more than ticket size actually.
Decision: We're keeping the separated on-call rotation permanently. We considered going back to a shared rotation to cut headcount overhead, but the cycle-time data made it clear that would undo the gains.
Charlotte: Open question raised but unresolved — does smaller ticket size reduce quality (more integration bugs), or was that wash? We don't have enough bug data yet to say.
Wei: Solution attempted: we tried a "no-meeting Wednesdays" policy two months ago to give people focus time. Result was inconclusive — cycle time didn't move much, so we're not sure it's worth keeping.
Sam: Let's keep no-meeting Wednesdays for now since it's low-cost, but it's not the lever that mattered.
Action item: Wei to pull integration-bug-rate data correlated with ticket size, owner Wei, due in two weeks.
Outcome: Team shipped 34% more PRs this quarter than last, primarily attributed to the on-call split.`,
  },
  {
    title: "Pricing Strategy Session",
    text: `Attendees: Dana (Finance), Priya (Sales), CEO Tom

Tom: We're losing some enterprise deals to a competitor on price. Do we drop our enterprise tier price?
Priya: I pulled the lost-deal notes. In 4 of 6 lost deals, price was cited, but in all 6, "missing SSO" was also cited. Price wasn't the only factor.
Dana: If we drop price 20% to match the competitor, modeled revenue impact is -$180k/quarter even assuming we win back those deals, because it also discounts our existing enterprise base via renewal parity clauses.
Decision: Instead of a price cut, we're prioritizing SSO support for the next release, because the lost-deal data showed it was cited in every loss while price wasn't universal, and the cost of building SSO is one-time engineering effort versus a recurring revenue hit from a price cut.
Tom: We did consider a middle path — a price cut only for deals above $50k ACV — but Dana's model showed renewal parity clauses would still trigger, so we ruled that out too.
Priya: Question we couldn't answer in this meeting: would SSO alone close those deals, or do we also need the price move? We won't know until SSO ships and we re-engage those prospects.
Action item: Priya to re-engage the 6 lost-deal contacts once SSO ships, owner Priya.
Outcome: Decision logged; no pricing change made this quarter.`,
  },
];
