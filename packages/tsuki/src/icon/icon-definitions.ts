import ArrowLeftOutlined from '@ant-design/icons-svg/lib/asn/ArrowLeftOutlined'
import CheckCircleTwoTone from '@ant-design/icons-svg/lib/asn/CheckCircleTwoTone'
import CheckOutlined from '@ant-design/icons-svg/lib/asn/CheckOutlined'
import CloseCircleFilled from '@ant-design/icons-svg/lib/asn/CloseCircleFilled'
import CloseOutlined from '@ant-design/icons-svg/lib/asn/CloseOutlined'
import DeleteOutlined from '@ant-design/icons-svg/lib/asn/DeleteOutlined'
import DownOutlined from '@ant-design/icons-svg/lib/asn/DownOutlined'
import ExclamationOutlined from '@ant-design/icons-svg/lib/asn/ExclamationOutlined'
import EyeInvisibleOutlined from '@ant-design/icons-svg/lib/asn/EyeInvisibleOutlined'
import EyeOutlined from '@ant-design/icons-svg/lib/asn/EyeOutlined'
import InfoCircleOutlined from '@ant-design/icons-svg/lib/asn/InfoCircleOutlined'
import LeftOutlined from '@ant-design/icons-svg/lib/asn/LeftOutlined'
import MinusOutlined from '@ant-design/icons-svg/lib/asn/MinusOutlined'
import PlusOutlined from '@ant-design/icons-svg/lib/asn/PlusOutlined'
import RightOutlined from '@ant-design/icons-svg/lib/asn/RightOutlined'
import SearchOutlined from '@ant-design/icons-svg/lib/asn/SearchOutlined'
import type { IconDefinition } from '@ant-design/icons-svg/lib/types'

const definitions = {
  ArrowLeftOutlined,
  CheckCircleTwoTone,
  CheckOutlined,
  CloseCircleFilled,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  ExclamationOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  MinusOutlined,
  PlusOutlined,
  RightOutlined,
  SearchOutlined,
} satisfies Record<string, IconDefinition>

export type IconName = keyof typeof definitions

export function getIconDefinition(name: IconName): IconDefinition | undefined {
  return Object.hasOwn(definitions, name) ? definitions[name] : undefined
}
