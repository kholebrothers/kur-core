/** Kopfmarke und Personenanker nach dem lifetracker-Prototyp. */
export function kopf({marke, tag, person, beiPerson, dokument=globalThis.document}) {
  const root=dokument.createElement('header'); root.className='kur-kopf';
  const innen=dokument.createElement('div');innen.className='kur-kopf__innen';
  const titel=dokument.createElement('div');titel.className='kur-kopf__marke';titel.textContent=marke;
  const zeit=dokument.createElement('span');zeit.className='kur-kopf__tag';zeit.textContent=tag;titel.append(zeit);
  const avatar=dokument.createElement('button');avatar.type='button';avatar.className='kur-kopf__person';
  avatar.textContent=person.initialen;avatar.setAttribute('aria-label',person.label);avatar.onclick=beiPerson;
  innen.append(titel,avatar);root.append(innen);return root;
}
