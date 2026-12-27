const message = (id, person, time, subject, body, state = {}) => ({ id, folder: 'Inbox', person, time, subject, body, starred: false, unread: false, ...state });

export const initialMessages = [
  message(
    1,
    'Avery Chen',
    '10:42',
    'Trail plan for Saturday',
    [
      'The forecast looks clear, so I think we should take the ridge route and start at eight.',
      'It is about eleven kilometres with one steep section near the end. Bring two litres of water, a light jacket, and something to share for lunch.',
      'I can pick up two people from the station. Let me know if you need a ride.',
    ],
    { starred: true }
  ),
  message(
    2,
    'Jordan Lee',
    '09:15',
    'Design review notes',
    ['Thanks for walking us through the new layout. I wrote down the open questions.', 'The main one is how the list should behave on a small tablet. Can we look at it together tomorrow?'],
    {
      unread: true,
    }
  ),
  message(3, 'Studio Supply', '08:30', 'Your order is on its way', ['Your desk lamp left our warehouse this morning.', 'It should arrive on Thursday between nine and noon.'], { unread: true }),
  message(4, 'Morgan Patel', 'Yesterday', 'Book club pick', [
    'I have narrowed it down to three titles and would love a tiebreaker.',
    'Reply with your favourite before Friday and I will order the copies.',
  ]),
  message(5, 'Sam Rivera', 'Yesterday', 'Photos from the workshop', ['I sorted the photos and removed the blurry ones.', 'Pick the five you like best for the summary page.'], { starred: true }),
  message(6, 'Taylor Kim', 'Mon', 'Lunch next week?', ['I will be in your part of town on Wednesday.', 'The noodle place on the corner is open again if you are free around half past twelve.']),
  message(7, 'City Library', 'Mon', 'Two loans are due soon', ['Two of your loans are due in three days.', 'You can renew each of them once if nobody else is waiting.']),
  message(8, 'Riley Novak', 'Sun', 'Garden swap', ['I have more tomato seedlings than I can plant.', 'Would you trade a few for some of your basil?']),
  message(9, 'Jordan Lee', '09:40', 'Re: Design review notes', ['Tomorrow at ten works for me. I will bring the tablet.'], { folder: 'Sent' }),
  message(10, 'Morgan Patel', '12 May', 'Minutes from April', ['Here are the notes from our last meeting.'], { folder: 'Archive' }),
];
