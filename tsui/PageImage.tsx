import {makeSxProps, SxPropsParam} from './Mui/SxPropsUtil'
import ImgElement from './DomElements/ImgElement'



interface Props {
    src?: string
    alt?: string
    
    width?: number
    height?: number
    draggable?: boolean
    sx?: SxPropsParam
}

export default function PageImage(props: Props) {

    let width = props.width
    let height = props.height
    let sxWidth: number | undefined = undefined
    let sxHeight: number | undefined = undefined

    let sxProps = makeSxProps(props.sx)

    for (let sx of sxProps) {
        if (!sx) continue

        sxWidth = sx['width'] ?? sxWidth
        sxHeight = sx['height'] ?? sxHeight
    }

    sxWidth = sxWidth ? undefined : width
    sxHeight = sxHeight ? undefined : height

    return (
        <ImgElement
            src={props.src}
            alt={props.alt ?? props.src}
            draggable={props.draggable === true ? 'true' : 'false'}
            sx={[
                ...sxProps,
                {
                    width: sxWidth,
                    height: sxHeight,
                },
            ]}
        />
    )
}
