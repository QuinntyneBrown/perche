// Fictional interview copy from the perche design. No network or model calls.
const NOBODY_PAYS = /^(nobody|no one|no-one|free\b|it'?s free|it’s free|no fees?)/i;

const examples = [
  {
    id: 'letter',
    kind: 'Launch',
    title: 'A paid newsletter',
    draft:
      'I want to publish a paid newsletter for independent designers. I think people will pay for practical project breakdowns.',
    decisions: [
      {
        id: 'buyer',
        topic: 'First reader',
        after: [],
        question: 'Which designers would you approach first?',
        challenge: 'Demand is an assumption. A reader with a specific problem can give you a clearer signal.',
        recommendation: 'Start with freelance designers pricing their first large project.',
        followUp: 'Name one kind of reader you could reach this week.',
        assumption: {
          claim: 'A reader would pay for a breakdown.',
          test: 'Offer a sample with a refundable preorder to five readers.'
        }
      },
      {
        id: 'budget',
        topic: 'Time budget',
        after: [],
        question: 'How much time can one issue take?',
        challenge: 'A long first issue may hide an unsustainable schedule.',
        recommendation: 'Limit each issue to four hours, including outreach.',
        followUp: 'Which block of time can you protect even on a busy week?'
      },
      {
        id: 'price',
        topic: 'Pilot price',
        after: ['buyer', 'budget'],
        question: 'What price would test real demand?',
        challenge:
          'A compliment costs nothing. A preorder tests willingness to pay before you commit to a series.',
        recommendation: 'Offer a refundable $10 preorder for two issues.',
        open: {
          question: 'How would you test a price with this group?',
          recommendation: 'Offer this group one paid pilot before you commit more time.'
        },
        followUp: 'Pick one price and one short trial period.'
      },
      {
        id: 'offer',
        topic: 'Launch test',
        after: ['price'],
        question: 'What would justify the next issue?',
        challenge: 'A clear threshold keeps one enthusiastic reply from deciding the whole launch.',
        recommendation: 'Send a sample to five readers. Continue if two preorder at the test price.',
        followUp: 'How many people would have to commit?'
      }
    ]
  },
  {
    id: 'idea',
    kind: 'Idea',
    title: 'Neighbours lending each other tools',
    draft:
      'An app that lets neighbours lend each other tools, so nobody buys a drill they use twice a year. People list what they own and borrowers pay a small fee.',
    decisions: [
      {
        id: 'supply',
        topic: 'First listings',
        after: [],
        question: 'Will you list the first 20 tools yourself, in one building?',
        challenge:
          'Your draft assumes people will list what they own. Nobody opens a lending app twice if it has nothing to lend.',
        recommendation: 'I’ll list the first 20 tools myself, in one building.',
        followUp: 'Is there one building where you could put 20 tools up yourself?',
        assumption: {
          claim: 'Owners will add their own tools once they see others borrowing.',
          test: 'Put a sign-up sheet in one lobby for a week and count the tools people offer.'
        }
      },
      {
        id: 'problem',
        topic: 'Reason to borrow',
        after: [],
        question: 'Should you start with tools that are costly or bulky, and leave drills out?',
        challenge:
          'You describe waste as the problem. The person who needs a drill may only care that buying one is quick.',
        recommendation: 'Start with costly or bulky tools: tile saws, ladders, carpet cleaners.',
        followUp: 'Which one tool would you be annoyed to buy for a single weekend?',
        assumption: {
          claim: 'Buying a costly tool is enough of a nuisance that people would rather borrow.',
          test: 'Ask five neighbours about the last tool they bought for one job.'
        }
      },
      {
        id: 'payer',
        topic: 'Who pays',
        after: [],
        question: 'Do borrowers pay for each loan, with no fee for owners?',
        challenge:
          'A small fee has to cover payments, support and the odd broken saw. Decide who carries that before you decide how much.',
        recommendation: 'Borrowers pay for each loan. Listing costs owners nothing.',
        followUp: 'If only one side could ever pay, should it be the borrower?'
      },
      {
        id: 'price',
        topic: 'Price of a loan',
        after: ['payer', 'problem'],
        question: 'Is a weekend loan 10% of what the tool costs new?',
        challenge:
          'The price has to beat buying a cheap one, and still be worth an owner’s trouble. Those pull in opposite directions.',
        recommendation: 'A weekend loan costs 10% of the tool’s price new.',
        open: {
          question: 'Will you set one simple price rule before launch, and change it after a month?',
          recommendation: 'One simple price rule at launch, reviewed after a month of loans.'
        },
        followUp: 'Would you pay 10% of the price to borrow it for a weekend yourself?',
        assumption: {
          claim: 'The price feels cheap to borrowers and fair to owners.',
          test: 'Offer three real loans at that price before building anything.'
        },
        dropIf: { id: 'payer', match: NOBODY_PAYS }
      },
      {
        id: 'funding',
        topic: 'Running costs',
        after: ['payer'],
        question: 'If nobody pays, will you cover the first year yourself up to a fixed amount?',
        challenge: 'Without a fee, someone still pays for hosting, support and broken tools.',
        recommendation: 'I’ll cover the first year myself, up to an amount I write down now.',
        followUp: 'Can you name an amount you could lose on this without minding?',
        onlyIf: { id: 'payer', match: NOBODY_PAYS }
      },
      {
        id: 'damage',
        topic: 'Broken tools',
        after: ['supply'],
        question: 'Does the borrower pay for repairs, up to a value agreed before pickup?',
        challenge:
          'One argument between neighbours over a broken saw could end lending in the whole building.',
        recommendation: 'The borrower pays for repairs, up to a value agreed before pickup.',
        followUp: 'If a borrowed saw came back broken tomorrow, should the borrower pay?'
      },
      {
        id: 'handover',
        topic: 'Handover',
        after: ['supply', 'problem'],
        question: 'Do the two neighbours simply agree a time and meet?',
        challenge: 'Lockers and couriers solve a problem you may not have within one building.',
        recommendation: 'Neighbours agree a time and meet. No lockers or couriers yet.',
        open: {
          question: 'For the first version, do the two people arrange the handover themselves?',
          recommendation: 'The two people arrange the handover themselves in the first version.'
        },
        followUp: 'Could the first ten loans work with two people just messaging each other?'
      },
      {
        id: 'stop',
        topic: 'When to stop',
        after: ['price', 'funding', 'damage'],
        question: 'Will you stop if there are fewer than 30 loans in the first eight weeks?',
        challenge: 'Without a number agreed now, any result later will look like a reason to go on.',
        recommendation: 'I’ll stop if there are fewer than 30 loans in the first eight weeks.',
        open: {
          question: 'Will you pick a number of loans for week eight, and stop if you miss it?',
          recommendation: 'I’ll pick a number of loans for week eight and stop if we miss it.'
        },
        followUp: 'What is the lowest number of loans that would still make you want to go on?'
      }
    ]
  },
  {
    id: 'plan',
    kind: 'Plan',
    title: 'Moving a team to six-week cycles',
    draft:
      'Move our 12-person team from two-week sprints to six-week cycles in September. Everyone picks their own work at the start of each cycle.',
    decisions: [
      {
        id: 'reason',
        topic: 'The real problem',
        after: [],
        question: 'Is the problem that work gets cut to fit two weeks, so bigger jobs never finish?',
        challenge: 'Your draft names a new rhythm. It doesn’t say what is wrong with the old one.',
        recommendation: 'Work gets cut to fit two weeks, so bigger jobs never finish.',
        followUp: 'Think of the last job that dragged on. Was the two-week limit the cause?',
        assumption: {
          claim: 'Sprint length is the cause, and not unclear priorities.',
          test: 'List the last five unfinished jobs and write down why each one stalled.'
        }
      },
      {
        id: 'choosing',
        topic: 'Who picks the work',
        after: [],
        question: 'Will the team lead set a shortlist that people choose from?',
        challenge:
          'If everyone picks freely, two people can want the same job while nobody takes the urgent one.',
        recommendation: 'The team lead sets a shortlist, and people choose from it.',
        followUp: 'When nobody picks an urgent job, should the team lead assign it?'
      },
      {
        id: 'promised',
        topic: 'Work already promised',
        after: [],
        question: 'Should promised work ship first, even if the change slips to October?',
        challenge: 'September is a date in your draft with no reason beside it.',
        recommendation: 'Promised work ships first, even if the change slips to October.',
        followUp: 'Would anyone outside the team notice if you started in October?'
      },
      {
        id: 'support',
        topic: 'Bugs and support',
        after: ['reason', 'choosing'],
        question: 'Will two people take support each week, so the other ten are left alone?',
        challenge: 'Six quiet weeks only happen if somebody is catching the interruptions.',
        recommendation: 'Two people take support each week. The other ten are left alone.',
        followUp: 'Could you try the two-person rota for just the first two weeks?',
        assumption: {
          claim: 'Two people can keep up with a normal week of support.',
          test: 'Count last month’s support requests and who answered them.'
        }
      },
      {
        id: 'scope',
        topic: 'Who changes first',
        after: ['reason', 'promised'],
        question: 'Should four people try one cycle first, while the other eight keep sprints?',
        challenge: 'Moving all 12 at once leaves you nothing to compare the result with.',
        recommendation: 'Four people try one cycle first. The other eight keep sprints.',
        followUp: 'Is there a group of about four whose work rarely touches the others?'
      },
      {
        id: 'unfinished',
        topic: 'Unfinished work',
        after: ['choosing'],
        question: 'Does unfinished work stop at week six, unless the lead gives it another cycle?',
        challenge: 'If work rolls over by default, you have made a longer sprint.',
        recommendation: 'Unfinished work stops at week six unless the lead gives it another cycle.',
        followUp: 'Would you let one job run into a second cycle without discussing it?'
      },
      {
        id: 'judge',
        topic: 'How to judge it',
        after: ['scope', 'support'],
        question: 'Is it a success if one bigger job finishes and support replies are no slower than now?',
        challenge: 'A new rhythm feels better for a while whether or not it works.',
        recommendation: 'Success is one bigger job finished, with support replies no slower than now.',
        followUp: 'If only one thing could improve after one cycle, should it be finishing bigger jobs?'
      }
    ]
  },
  {
    id: 'decision',
    kind: 'Decision',
    title: 'Taking a smaller salary to lead a team',
    draft:
      'I’ve been offered a job at a smaller company for 15% less pay. I’d lead a team for the first time. I have two weeks to answer.',
    decisions: [
      {
        id: 'want',
        topic: 'The job itself',
        after: [],
        question: 'If the pay were equal, would you take it today?',
        challenge: 'Your draft gives a reason against and a reason for, but not which one is stronger.',
        recommendation: 'Yes. If the pay were equal I would take it today.',
        followUp: 'If the offer vanished tomorrow, would you be disappointed?'
      },
      {
        id: 'floor',
        topic: 'Lowest pay',
        after: [],
        question: 'Will you judge the pay against what you actually spend, and forget the 15%?',
        challenge: 'A percentage tells you how it compares. It doesn’t tell you if you can live on it.',
        recommendation: 'I’ll judge the pay against what I actually spend each month.',
        followUp: 'Do you know what you spent last month, to the nearest hundred?',
        assumption: {
          claim: 'The lower salary covers what you spend now.',
          test: 'Add up the last three months of spending before you reply.'
        }
      },
      {
        id: 'stay',
        topic: 'If you stay',
        after: [],
        question: 'If you stay, is it true that nothing changes unless you ask for a lead role?',
        challenge: 'You’re weighing the offer against today. The fair comparison is a year from now.',
        recommendation: 'If I stay, nothing changes unless I ask for a lead role.',
        followUp: 'Has anyone at work told you when you could lead a team?'
      },
      {
        id: 'company',
        topic: 'The company’s future',
        after: ['want', 'floor'],
        question: 'Will you ask how long they can keep paying you, and refuse if it’s under 18 months?',
        challenge: 'Less pay for more responsibility only works if the company is still there.',
        recommendation: 'I’ll ask how long their money lasts. Under 18 months is a no.',
        followUp: 'Would you still join if you learned they had one year of money left?'
      },
      {
        id: 'ask',
        topic: 'What to ask for',
        after: ['want', 'floor'],
        question: 'Will you ask for half the difference back, and a written pay review in six months?',
        challenge: 'You’ve treated 15% less as fixed. Nothing in your draft says you’ve tried to move it.',
        recommendation: 'I’ll ask for half the difference and a written pay review in six months.',
        followUp: 'If they could only give you one, would you choose the written review?',
        assumption: {
          claim: 'They have room to move on pay.',
          test: 'Ask the recruiter for the salary range before you make a request.'
        }
      },
      {
        id: 'tell',
        topic: 'Your current employer',
        after: ['stay'],
        question: 'Will you ask about a lead role at work without mentioning the offer?',
        challenge: 'Mentioning an offer can’t be undone. Asking about your future can’t hurt you.',
        recommendation: 'I’ll ask about a lead role at work without mentioning the offer.',
        followUp: 'Would a lead role at your current job make you turn the offer down?'
      },
      {
        id: 'refuse',
        topic: 'What makes it a no',
        after: ['company', 'ask'],
        question: 'Is it a no if they avoid either question, about money or about the review?',
        challenge: 'On the last day you’ll feel pressure to say yes. Choose your reason to refuse now.',
        recommendation: 'It’s a no if they avoid my question about money or the review.',
        open: {
          question: 'Will you write down one thing that would make you refuse, and hold to it?',
          recommendation: 'I’ll write down one thing that would make me refuse, and hold to it.'
        },
        followUp: 'What answer from them would make you uneasy enough to walk away?'
      }
    ]
  }
];

/** Asked of anything the person writes for themselves, so it takes nothing for granted. */
const ownDraft = {
  id: 'own',
  kind: 'Your draft',
  title: 'Your draft',
  draft: '',
  decisions: [
    {
      id: 'outcome',
      topic: 'What success is',
      after: [],
      question: 'Will you judge this by one result you could show somebody a year from now?',
      challenge: 'It’s easy to describe what you’ll do. It’s harder to say what will be different.',
      recommendation: 'I’ll judge it by one result I could show somebody a year from now.',
      followUp: 'If it went well, what would you point to first?'
    },
    {
      id: 'people',
      topic: 'Who else decides',
      after: [],
      question: 'Is there one other person whose “no” would end this?',
      challenge: 'Most plans depend on somebody who hasn’t been asked yet.',
      recommendation: 'Yes, one person could end it, and I’ll talk to them first.',
      followUp: 'Who would you least like to hear “no” from?',
      assumption: {
        claim: 'That person will agree once they hear the whole plan.',
        test: 'Describe it to them in two minutes and ask what worries them.'
      }
    },
    {
      id: 'nothing',
      topic: 'Doing nothing',
      after: [],
      question: 'If you did nothing for three months, would things stay about the same?',
      challenge: 'If waiting costs little, you have time to test this before you commit.',
      recommendation: 'Yes. Three months of waiting costs me little.',
      followUp: 'Is there a real deadline, or one you chose?'
    },
    {
      id: 'risk',
      topic: 'Weakest part',
      after: ['outcome', 'people'],
      question: 'Is the weakest part whether other people want this as much as you do?',
      challenge: 'You know your own reasons well. Everyone else’s are still a guess.',
      recommendation: 'The weakest part is whether other people want this as much as I do.',
      followUp: 'Which part would you rather not be asked about?'
    },
    {
      id: 'limit',
      topic: 'What you’ll risk',
      after: ['outcome', 'nothing'],
      question: 'Will you set a limit on the time and money before you start?',
      challenge: 'Limits set halfway through tend to move.',
      recommendation: 'I’ll write down a limit on time and money before I start.',
      followUp: 'How many weeks could you lose on this without regretting it?'
    },
    {
      id: 'test',
      topic: 'First test',
      after: ['risk'],
      question: 'Will you test the weakest part this week, with something small and real?',
      challenge: 'Asking people for an opinion is easy to pass. Ask them to commit to something.',
      recommendation: 'I’ll test the weakest part this week by asking for a small commitment.',
      followUp: 'What could you try by Friday that might prove you wrong?',
      assumption: {
        claim: 'A small test this week will tell you something true about the whole plan.',
        test: 'Before you run it, write down the result that would change your mind.'
      }
    },
    {
      id: 'stop',
      topic: 'When to stop',
      after: ['test', 'limit'],
      question: 'Will you stop if the test fails or you reach your limit?',
      challenge: 'Agree now what would end this. It’s much harder to see once you’ve started.',
      recommendation: 'I’ll stop if the test fails or I reach my limit.',
      followUp: 'Which would be harder to accept: a failed test, or a limit reached?'
    }
  ]
};

globalThis.percheExamples = [...examples.slice(1), examples[0], ownDraft];
