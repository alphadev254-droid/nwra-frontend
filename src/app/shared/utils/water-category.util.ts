export enum WaterCategory {
    GROUNDWATER = 'GROUNDWATER',
    SURFACE_WATER = 'SURFACE_WATER',
    DRILLING_WATER = 'DRILLING_WATER',
    EFFLUENT = 'EFFLUENT',
    UNKNOWN = 'UNKNOWN'
}

export function getWaterCategory(text: string): WaterCategory {
    const lower = text.toLowerCase();

    if (lower.includes('ground water') || lower.includes('groundwater')) {
        return WaterCategory.GROUNDWATER;
    }

    if (lower.includes('surface water')) {
        return WaterCategory.SURFACE_WATER;
    }

    if (lower.includes('drilling') || lower.includes('borehole')) {
        return WaterCategory.DRILLING_WATER;
    }

    if (lower.includes('effluent') || lower.includes('discharge')) {
        return WaterCategory.EFFLUENT;
    }

    return WaterCategory.UNKNOWN;
}
