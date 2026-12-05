import { Popup as PopupRoot } from './popup'
import { PopupSwiper } from './popup-swiper'

export const Popup = Object.assign(PopupRoot, { Swiper: PopupSwiper })
export { PopupSwiper }
export type {
  PopupClassNames,
  PopupPosition,
  PopupProps,
  PopupStyles,
  PopupSwipeDirection,
  PopupSwipeDragArea,
  PopupSwiperClassNames,
  PopupSwiperProps,
  PopupSwiperStyles,
} from './types'
