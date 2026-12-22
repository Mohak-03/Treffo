/**
 * Opens the "Delete your account" section when it is linked to.
 */

const openDeleteSection = () => {
  if (location.hash === '#delete-account') $('#delete-account').open = true;
};
addEventListener('hashchange', openDeleteSection);
$('#dl').onclick = () => ($('#delete-account').open = true);
openDeleteSection();
