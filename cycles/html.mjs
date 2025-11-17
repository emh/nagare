const parse = (spec) => {
    const [prefix, ...classes] = spec.split('.');
    const [name, id] = prefix.split('#');

    return [name, id, classes];
};

export const set = (spec, params = {}, ...children) => {
    const [name, id, classes] = parse(spec);

    const el = document.createElement(name);

    if (id) el.id = id;
    if (classes) classes.forEach((c) => el.classList.add(c));

    Object.keys(params).forEach((k) => {
        el[k] = params[k];
    });

    el.append(...children.filter((c) => c));

    return el;
};

export const get = (spec) => {
    const els = document.querySelectorAll(spec);

    return els.length === 1 ? els[0] : els;
};

export const value = (name) => {
    const el = get(`[name="${name}"]`);

    if (el === null) return null;

    if (!el.length) return el.value;

    if (el[0].type === 'radio') return Array.of(...el).find((e) => e.checked)?.value;

    return Array.of(...el).map((e) => e.value);
};

export const button = (label, onclick) => set('button', { onclick }, label);

export const span = (text, classes = []) => set(['span', ...classes].join('.'), {}, text);

export const main = (...content) => set('main', {}, ...content);

export const footer = (...content) => set('footer', {}, ...content);

export const input = (attrs, classes = []) => set(['input', ...classes].join('.'), attrs);

export const setSvg = (name) => document.createElementNS("http://www.w3.org/2000/svg", name);

export const svg = (...children) => {
    const el = setSvg('svg');

    el.append(...children);

    return el;
};

export const circle = (cx, cy, r) => {
    const el = setSvg('circle');

    el.setAttributeNS(null, 'cx', cx);
    el.setAttributeNS(null, 'cy', cy);
    el.setAttributeNS(null, 'r', r);

    return el;
};
