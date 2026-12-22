/**
 * Privacy switches.
 */

const SWITCH_LABELS = [
  'Can see your location',
  'Everyone in it can see your location',
  'Can see your location',
];
$$('#sw input').forEach((s, i) => {
  const f = () =>
    (s.closest('label').querySelector('small').textContent = s.checked
      ? SWITCH_LABELS[i]
      : 'Hidden. They can’t see where you are');
  s.onchange = f;
  f();
});
