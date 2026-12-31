import { person } from './career.ts';

/** What the contact form looks like as FHIR. It only exists in the visitor's browser and is never published. */
export const message = ({ name = '', text = '', sent = '' } = {}) => ({
  resourceType: 'Communication',
  id: 'message',
  status: sent ? 'completed' : 'preparation',
  ...(sent && { sent }),
  recipient: [{ reference: 'Practitioner/sudharsanan', display: person.name }],
  ...(name && { sender: { display: name } }),
  ...(text && { payload: [{ contentString: text }] }),
});
