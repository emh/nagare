import { get, set, button, span, main, footer, input, value, svg, circle } from './html.mjs';
import { CIRCUIT, CONTINUOUS, DENSITY, EMOM, SUPERSET, VOLUME, model } from './model.mjs';
import { init, read, update, createId, create } from './state.mjs';

const isPositiveInteger = (s) => {
    const n = Math.floor(Number(s));

    return n !== Infinity && String(n) === s && n > 0;
}

const volumeIcon = () => {
    const circles = [];

    for (let i = 0; i < 5; i++) {
        for (let j = 0; j <= i; j++) {
            circles.push(circle(10 + i * 20, 90 - j * 20, 8));
        }
    }

    const el = svg(...circles);

    el.classList.add('icon');
    el.classList.add('volume');

    el.setAttributeNS(null, 'viewBox', '0 0 100 100');
    el.setAttributeNS(null, 'height', '24');
    el.setAttributeNS(null, 'width', '24');

    return el;
}

const header = (leftButton, title, rightButton) => {
    const spec = rightButton ? 'header' : 'header.one-button';

    return set(
        spec,
        {},
        leftButton,
        span(title, ['title']),
        rightButton ?? set('span.placeholder')
    );
};

const selectCycle = (id) => {
    update('ui', { currentCycle: id, isCreatingCycle: false });
    render();
};

const cycle = (cycle) => set(
    'li.cycle',
    { onclick: () => selectCycle(cycle.id) },
    span(cycle.title, ['title']),
    span(`${cycle.exercises.map((e) => e.name).join(', ')}`, ['spec'])
);

const cyclesList = (cycles) => set('ul#cycle-list', {}, ...cycles.map(cycle));

const openMenu = (e) => {
    e.stopPropagation();

    const menu = get('#menu');
    const body = get('body');
    const cleanup = (e) => {
        e.stopPropagation();
        menu.classList.remove('open');
    };

    menu.classList.add('open');
    body.addEventListener('click', cleanup, { once: true, capture: true });
};

const menuItem = (label, onclick) => set('li', { onclick }, label);

const menu = () => set(
    'ul#menu',
    {},
    menuItem('help', () => console.log('help')),
    menuItem('download', () => console.log('download')),
    menuItem('about', () => console.log('about'))
);

const openNewCycle = () => {
    update('ui', { isCreatingCycle: true });
    render();
};

const home = () => [
    header(
        button('☰', openMenu),
        'cycles',
        button('+', openNewCycle)
    ),
    menu(),
    main(
        cyclesList(read('model.cycles'))
    )
];

const backToHome = () => {
    update('ui', { currentCycle: null, isCreatingCycle: false });
    render();
};

const cycleDetails = (cycle) => set(
    'div.cycle-detail',
    {},
    span(`${cycle.type} cycle: ${cycle.timing} ${cycle.setType ?? ''}`, ['settings']),
    span(`${cycle.exercises.map((e) => e.name).join(', ')}`, ['spec'])
);

const workouts = (cycle) => {
    return null;
};

const detail = () => {
    const id = read('ui.currentCycle');
    const cycles = read('model.cycles');
    const cycle = cycles.find((c) => c.id === id);

    return [
        header(
            button('<', backToHome),
            `${cycle.title}`,
            button('︙', () => console.log('menu'))
        ),
        main(
            cycleDetails(cycle),
            workouts(cycle)
        )
    ];
};

const field = (label, control, classes = []) => set(
    ['div', 'field', ...classes].join('.'),
    {},
    set('label', {}, label),
    control
);

const fieldRow = (...fields) => set('div.field-row', {}, ...fields);

const cycleTypeSelector = () => set(
    'div#type-selector.radio-group',
    {},
    set(
        'div.radio',
        {},
        set('input', { type: 'radio', name: 'cycle-type', id: 'type-volume', value: VOLUME, checked: true }),
        set('label', { for: 'type-volume' }, 'volume')
    ),
    set(
        'div.radio',
        {},
        set('input', { type: 'radio', name: 'cycle-type', id: 'type-density', value: DENSITY }),
        set('label', { for: 'type-density' }, 'density')
    )
);

const timingField = () => set(
    'div#timing.radio-group',
    {},
    set(
        'div.radio',
        {},
        set('input', { type: 'radio', name: 'timing', id: 'timing-emom', value: EMOM, checked: true }),
        set('label', { for: 'timing-emom' }, 'emom'),
        input({ name: 'emom-min', value: 1, type: 'number', id: 'emom-min' }, ['bordered'])
    ),
    set(
        'div.radio',
        {},
        set('input', { type: 'radio', name: 'timing', id: 'timing-continuous', value: CONTINUOUS }),
        set('label', { for: 'timing-continuous' }, 'continuous')
    )
);

const setTypeSelector = () => set(
    'div#set-type-selector.field-row',
    {},
    field(
        'set type:',
        set(
            'div.radio-group',
            {},
            set(
                'div.radio',
                {},
                set('input', { type: 'radio', name: 'set-type', id: 'type-superset', value: SUPERSET, checked: true }),
                set('label', { for: 'type-superset' }, 'superset')
            ),
            set(
                'div.radio',
                {},
                set('input', { type: 'radio', name: 'set-type', id: 'type-circuit', value: CIRCUIT }),
                set('label', { for: 'type-circuit' }, 'circuit')
            )
        )
    )
);

const updateExercises = () => {
    const container = get('#exercises');
    let count = 0;

    for (const row of container.querySelectorAll('.field-row')) {
        let isEmpty = true;

        for (const field of row.querySelectorAll('input')) {
            if (field.value !== '') {
                isEmpty = false;
                break;
            }
        }

        if (isEmpty) {
            row.remove();
        } else if (row.id !== 'set-type-selector') {
            count++;
        }
    }

    container.append(exerciseRow());

    const typeSelector = document.getElementById('set-type-selector');

    if (count > 1) {
        container.append(typeSelector ?? setTypeSelector());
    } else if (typeSelector) {
        typeSelector.remove();
    }
};

const exerciseRow = () => fieldRow(
    field('exercise:', input({ name: 'exercise', type: 'text', placeholder: 'snatch', onchange: updateExercises }), ['triple']),
    field('reps:', input({ name: 'reps', type: 'number', placeholder: '5', onchange: updateExercises })),
    field('weight:', input({ name: 'weight', type: 'number', placeholder: '24', onchange: updateExercises }))
);

const createCycle = () => {
    const exercises = value('exercise');
    const reps = value('reps');
    const weights = value('weight');

    const id = createId('cycle');

    const cycle = {
        id,
        title: value('title'),
        type: value('cycle-type'),
        sets: {
            from: value('sets-from'),
            to: value('sets-to'),
            by: value('sets-by')
        },
        timing: value('timing'),
        exercises: exercises ? exercises.filter((name) => name !== '').map((name, i) => ({
            name,
            reps: reps[i],
            weight: weights[i]
        })) : [],
        setType: value('set-type')
    };

    create('model.cycles', cycle);

    console.log(cycle);

    selectCycle(id);
};

const newCycleForm = () => set(
    'div.form',
    {},
    fieldRow(field('title:', input({ name: 'title', placeholder: 'kettlebell' }))),
    fieldRow(field('type:', cycleTypeSelector())),
    fieldRow(
        field('sets from:', input({ name: 'sets-from', type: 'number', min: 1, step: 1, placeholder: '6' })),
        field('to:', input({ name: 'sets-to', type: 'number', min: 1, step: 1, placeholder: '20' })),
        field('by:', input({ name: 'sets-by', type: 'number', min: 1, step: 1, placeholder: '2' }))
    ),
    fieldRow(
        field('timing:', timingField())
    ),
    set('div#exercises', {}, exerciseRow())
);

const newCycle = () => {
    return [
        header(
            button('<', backToHome),
            'New Cycle'
        ),
        main(
            newCycleForm()
        ),
        footer(
            fieldRow(
                button('cancel', backToHome),
                button('ok', createCycle)
            )
        )
    ]
};

const view = () => {
    const state = read('ui');

    if (state.isCreatingCycle) return newCycle();
    if (state.currentCycle) return detail();

    return home();
};

function render() {
    console.log('render', read());
    const body = document.querySelector('body');

    body.innerHTML = '';
    body.append(...view());
}

init(model);

render();