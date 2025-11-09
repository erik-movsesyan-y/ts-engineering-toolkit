import {SxProps, Theme} from '@mui/material/styles';
import {SystemStyleObject} from '@mui/system';
import {deepmerge} from '@mui/utils';

export type SxPropsParam = SxProps<Theme>;
export type SxObject = SystemStyleObject<Theme>;

export function makeSxProps(sx?: SxPropsParam) {
    return sx ? (Array.isArray(sx) ? sx : [sx]) : [];
}

export function getSxObject(sx?: SxPropsParam): SxObject {
    if (!sx) return {};

    if (Array.isArray(sx)) {
        if (sx.length > 0) return sx[0] as SxObject;
        return {};
    }

    return sx as SxObject;
}

export function combineSx(...sxItems: Array<SxProps<Theme> | null | undefined>): SxProps<Theme> {
    const flattened = sxItems.flatMap((item) => (!item ? [] : Array.isArray(item) ? item : [item])) as Array<
        SystemStyleObject<Theme> | ((theme: Theme) => SystemStyleObject<Theme>)
    >;

    if (flattened.length === 0) {
        return {};
    }
    if (flattened.length === 1) {
        return flattened[0];
    }
    return flattened;
}



export function combineSxFlat(...sxList: Array<SxProps<Theme> | null | undefined>): SxProps<Theme> {
    const entries = sxList.flatMap((sx) => (!sx ? [] : Array.isArray(sx) ? sx : [sx]));

    if (entries.length === 0) {
        return {};
    }

    const hasFunction = entries.some((e) => typeof e === 'function');

    if (!hasFunction) {
        return entries.reduce<SystemStyleObject<Theme>>(
            (acc, styleObj) => deepmerge(acc, styleObj as SystemStyleObject<Theme>),
            {}
        );
    }

    return (theme: Theme) => {
        return entries.reduce<SystemStyleObject<Theme>>((acc, style) => {
            const obj =
                typeof style === 'function'
                    ? (style as (theme: Theme) => SystemStyleObject<Theme>)(theme)
                    : (style as SystemStyleObject<Theme>);
            return deepmerge(acc, obj);
        }, {});
    };
}
