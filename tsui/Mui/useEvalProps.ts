import { Breakpoint, ResponsiveStyleValue, useMediaQuery, useTheme } from "@mui/system";
import { resolveBreakpointValues } from "@mui/system/breakpoints";

export function useEvalBoolProp(prop?: ResponsiveStyleValue<boolean>, defaultValue = false): boolean {

    const theme = useTheme();
    const valuesByBp = resolveBreakpointValues({
        values: prop,
        breakpoints: theme.breakpoints.values,
    });

  const matches = {
    xl: useMediaQuery(theme.breakpoints.up('xl')),
    lg: useMediaQuery(theme.breakpoints.up('lg')),
    md: useMediaQuery(theme.breakpoints.up('md')),
    sm: useMediaQuery(theme.breakpoints.up('sm')),
    xs: useMediaQuery(theme.breakpoints.up('xs')),
  };

    const keys = theme.breakpoints.keys as Breakpoint[];


    for (let i = keys.length - 1; i >= 0; i--) {
        const bp = keys[i];
        const v = valuesByBp[bp];
        if (v != null && matches[i]) {
            return v;
        }
    }

    return defaultValue;
}
