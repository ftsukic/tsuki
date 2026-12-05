/**
 * @title Prefix, suffix, and error
 * @description Add accessory content and an accessible validation message to an Input.
 */
import { useState } from 'react'
import { Input, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export default function InputAccessoriesExample() {
  const [amount, setAmount] = useState('12.50')
  const hasError = amount.length > 0 && !/^\d+(\.\d{1,2})?$/.test(amount)

  return (
    <View style={{ gap: 12 }}>
      <Input
        accessibilityLabel="Amount"
        error={hasError ? '请输入有效金额，最多保留两位小数' : undefined}
        keyboardType="decimal-pad"
        placeholder="0.00"
        prefix={<Text>$</Text>}
        suffix={<Text>USD</Text>}
        value={amount}
        onChangeText={setAmount}
      />
      <Text className={hasError ? 'text-tsuki-danger' : 'text-tsuki-muted'}>
        {hasError ? '金额格式不正确，请检查小数位。' : '请输入整数或最多两位小数。'}
      </Text>
    </View>
  )
}
