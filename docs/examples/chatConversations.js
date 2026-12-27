const members = {
  you: { id: 'you', name: 'You', status: 'Online' },
  avery: { id: 'avery', name: 'Avery Chen', status: 'Online' },
  jordan: { id: 'jordan', name: 'Jordan Lee', status: 'Online' },
  morgan: { id: 'morgan', name: 'Morgan Patel', status: 'Away' },
  sam: { id: 'sam', name: 'Sam Rivera', status: 'Offline' },
};

const say = (from, time, text) => ({ from, time, text });

export const initialConversations = [
  {
    id: 1,
    name: 'Design team',
    group: true,
    unread: 0,
    members: [members.you, members.avery, members.jordan, members.morgan, members.sam],
    messages: [
      say('avery', '09:58', 'Morning! The new onboarding screens are ready for a look.'),
      say('avery', '09:58', 'I kept the first step to one question, as we discussed.'),
      say('jordan', '10:04', 'Much calmer than the old version. Can we keep the progress bar visible on phones?'),
      say('you', '10:06', 'Yes, it fits if the title goes on one line. I will send an update before lunch.'),
      say('morgan', '10:12', 'Works for me. I can test it with two people this afternoon.'),
    ],
  },
  {
    id: 2,
    name: 'Jordan Lee',
    group: false,
    unread: 2,
    members: [members.you, members.jordan],
    messages: [
      say('you', '09:20', 'Did the tablet arrive?'),
      say('jordan', '09:41', 'It did. The list looks good at both sizes.'),
      say('jordan', '09:42', 'Want to go through it together at eleven?'),
    ],
  },
  {
    id: 3,
    name: 'Weekend hike',
    group: true,
    unread: 1,
    members: [members.you, members.avery, members.sam],
    messages: [say('sam', '08:15', 'Weather looks clear on Saturday.'), say('avery', '08:30', 'Then let us take the ridge route. Meet at the station at eight?')],
  },
  {
    id: 4,
    name: 'Morgan Patel',
    group: false,
    unread: 0,
    members: [members.you, members.morgan],
    messages: [say('morgan', 'Yesterday', 'Thanks for the book tip!'), say('you', 'Yesterday', 'Enjoy it. The second half is even better.')],
  },
  {
    id: 5,
    name: 'Sam Rivera',
    group: false,
    unread: 0,
    members: [members.you, members.sam],
    messages: [say('sam', 'Mon', 'I uploaded the workshop photos to the shared folder.')],
  },
];
