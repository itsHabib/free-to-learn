// A camera description, two candidate points and two clocks go in. Return
// prompts and answer formats. This file makes no model or network requests.
export const fields = ['target', 'axis', 'positive', 'clock'];
const questions = [
  'Which point should the marker follow? Choose the named part the viewer is measuring.',
  'Which picture coordinate changes in the motion we need to report? Across the picture uses x. Vertical uses y. Use the picture even if the camera is rotated.',
  'What direction in the real world corresponds to an increase on that picture axis? For x imagine a move to the RIGHT on screen. For y imagine a move UP on screen. Translate just that one move using the camera description.',
  'Which clock records the instant the camera captured the image? Ignore later events such as opening or drawing that image.',
];
export const menu = ({ targets, clocks }) => [targets, ['x', 'y'], ['right', 'down', 'up', 'left'], clocks];
const choice = values => ({ type: 'string', enum: values });
export function prompts(camera, mode='guided') {
  const choices = menu(camera);
  const list = fields.map((key, i) => key + ' = ' + choices[i].join(' or '));
  const context = 'The picture has x increasing to the right and y increasing up. Set up a replay from this description.\n' + camera.story;
  const ask = (key, i) => questions[i] + '\n' + list[i];
  if (mode === 'separate') return fields.map((key, i) => ({
    prompt: context + '\n\n' + ask(key, i) + '\nReturn just the selected string in JSON.',
    format: choice(choices[i]),
  }));
  if (mode !== 'plain' && mode !== 'guided') throw Error('Choose plain, guided or separate.');
  const request = 'Choose the target point, the picture axis for this movement, the real direction for an increase on that axis and the time the image was captured. Return JSON with keys target, axis, positive, clock.';
  const format = {type:'object', properties:Object.fromEntries(fields.map((k,i)=>[k,choice(choices[i])])),
    required:fields, additionalProperties:false};
  const hints = mode === 'guided' ? fields.map(ask).join('\n') : list.join('\n');
  return [{prompt: context + '\n\n' + request + '\n' + hints, format}];
}
