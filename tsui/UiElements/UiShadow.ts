import { UiElement } from './UiElement'

import { SxObject } from '../Mui/SxPropsUtil'

export interface UiShadowParams {
    fontSize?: number | string 
    fontWeight?: number | string 
}

export class UiFont extends UiElement implements UiShadowParams {
    fontSize?: number | string
    fontWeight?: number | string 

    constructor(i?: UiShadowParams) {
        super()

        if (i) {
            Object.assign(this, i)
        } 
    }

    override onCss(): SxObject {
        return {
            fontSize: this.fontSize,
            fontWeight: this.fontWeight,
        }
    }

}
