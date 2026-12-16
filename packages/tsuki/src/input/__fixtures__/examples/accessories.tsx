/**
 * @title 前后缀与错误提示
 * @description 为 Input 添加前后缀、登录账号下拉选项和无障碍校验提示。
 */
import { useState } from 'react'
import { Icon, Input, Text } from '@ftsukic/tsuki'
import { Pressable, View } from 'react-native'

const recentAccounts = ['alice@example.com', 'bob@example.com', 'carol@example.com']

export default function InputAccessoriesExample() {
  const [amount, setAmount] = useState('12.50')
  const [account, setAccount] = useState('alice@example.com')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const hasError = amount.length > 0 && !/^\d+(\.\d{1,2})?$/.test(amount)

  return (
    <View style={{ gap: 12 }}>
      <Input
        accessibilityLabel="金额"
        error={hasError ? '请输入有效金额，最多保留两位小数' : undefined}
        keyboardType="decimal-pad"
        placeholder="0.00"
        prefix={<Text>$</Text>}
        suffix={<Text>USD</Text>}
        value={amount}
        onChangeText={setAmount}
      />
      <Text className={hasError ? 'text-tsuki-danger' : 'text-tsuki-muted'}>
        {hasError ? '金额格式不正确，请检查小数位。' : '金额默认保留两位小数。'}
      </Text>
      <Input
        testID="login-account"
        accessibilityLabel="账号"
        placeholder="邮箱或手机号"
        value={account}
        onChangeText={setAccount}
        suffix={
          <Pressable
            testID="login-account-dropdown"
            accessibilityRole="button"
            accessibilityLabel="显示最近使用的账号"
            hitSlop={8}
            onPress={() => setDropdownOpen((open) => !open)}
          >
            <Icon name="DownOutlined" size={16} />
          </Pressable>
        }
      />
      {dropdownOpen ? (
        <View style={{ gap: 4 }}>
          {recentAccounts.map((item) => (
            <Pressable
              key={item}
              testID={`login-account-option-${item}`}
              onPress={() => {
                setAccount(item)
                setDropdownOpen(false)
              }}
              style={{ paddingVertical: 8 }}
            >
              <Text className="text-tsuki-foreground">{item}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Text className="text-tsuki-muted">
          点击下拉图标选择最近使用的账号；输入框可编辑且内容不为空时，默认清除操作仍可使用。
        </Text>
      )}
    </View>
  )
}
