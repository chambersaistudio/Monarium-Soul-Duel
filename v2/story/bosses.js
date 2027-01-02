// The strongest people in the hidden places. They have words of their own the first time somebody gets to
// them, and after the first time they lose. Poses: tools/hd-art/bonders/poses.py.
export const BOSSES = Object.freeze({
  // The creator's movie villain: calm, proud, never in a hurry. He gives orders where others ask.
  vaelor: {
    back: 84, // once he knows you, he turns round when you are this close
    stand: [476, 234, 'right'],
    meets: [
      ['vaelor', 'Listen. Do you hear that?', 'stand up'],
      ['vaelor', 'Nothing. Every Monari on this mountain is hiding.', 'stand up'],
      ['vaelor', 'So you’re the one who ruined everything for Lucian.', 'clap down'],
      ['vaelor', 'He was always too soft. He kept asking his Monari what it wanted.', 'folded down'],
      ['ask', [['InferX isn’t a weapon.', [['vaelor', 'Tell it that. I’d love to see you try.', 'folded down']]], ['I’m not scared of you.', [['vaelor', 'Good. It’s so boring when they run.', 'clap down']]]]],
      ['vaelor', 'My name is Vaelor. And InferX doesn’t need a friend. It needs orders.', 'command down'],
    ],
    last: 'This is your last chance to walk away.',
    beaten: [
      ['vaelor', '…', 'hit down'],
      ['vaelor', 'It fell. InferX has never fallen.', 'hit down'],
      ['vaelor', 'You didn’t give your team a single order. They just… wanted to win for you.', 'spent down'],
      ['vaelor', 'Enjoy it. Next time I won’t be surprised.', 'folded down'],
    ],
  },
});
