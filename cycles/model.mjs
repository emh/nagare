export const VOLUME = 'volume';
export const DENSITY = 'density';
export const EMOM = 'emom';
export const CONTINUOUS = 'continuous';
export const CIRCUIT = 'circuit';
export const SUPERSET = 'superset';

export const model = {
    ui: {
        currentCycle: null,
        isCreatingCycle: false
    },
    model: {
        cycles: [
            {
                "id": 1,
                "title": "kettlebell",
                "type": "volume",
                "sets": {
                    "from": "6",
                    "to": "20",
                    "by": ""
                },
                "timing": "emom",
                "exercises": [
                    {
                        "name": "snatch",
                        "reps": "5",
                        "weight": "24"
                    }
                ]
            }
        ]
    },
    _ids: {
        cycle: 1
    }
};
