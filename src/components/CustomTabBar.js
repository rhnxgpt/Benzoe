import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

export default function CustomTabBar({ state, descriptors, navigation }) {
  const { theme, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();

  const primaryColor = '#FF3D00';
  const inactiveColor = isDarkMode ? '#8E8E93' : '#8A8A8E';
  const backgroundColor = isDarkMode ? '#1C1C1E' : '#FFFFFF';
  const borderColor = isDarkMode ? '#2C2C2E' : '#E5E5EA';

  return (
    <View style={[styles.dockContainer, { backgroundColor, borderTopColor: borderColor, paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.dockRow}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          let iconName = 'home';
          let label = 'Home';

          if (route.name === 'Home') {
            iconName = 'home';
            label = 'Home';
          } else if (route.name === 'Category') {
            iconName = 'grid';
            label = 'Departments';
          } else if (route.name === 'Bookings') {
            iconName = 'file-text';
            label = 'Records';
          } else if (route.name === 'AI') {
            iconName = 'cpu';
            label = 'AI Chat';
          } else if (route.name === 'Profile') {
            iconName = 'user';
            label = 'Profile';
          }

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const activeIconColor = isFocused ? primaryColor : inactiveColor;

          return (
            <TouchableOpacity
              key={route.key}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={styles.tabItem}
            >
              <View style={styles.iconWrap}>
                <Feather
                  name={iconName}
                  size={20}
                  color={activeIconColor}
                />
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  { color: activeIconColor, fontWeight: isFocused ? '700' : '500' },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    borderTopWidth: 1,
    paddingTop: 8,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -3 },
    zIndex: 100,
  },
  dockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconWrap: {
    width: 32,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    letterSpacing: -0.1,
  },
});
