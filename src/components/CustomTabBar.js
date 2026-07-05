import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, DeviceEventEmitter, StyleSheet, TouchableOpacity, View, TextInput, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CustomTabBar({ state, descriptors, navigation }) {
  const { theme, isDarkMode } = useTheme();

  const translateX = useRef(new Animated.Value(0)).current;

  // Collapse/Expand Animated Values
  const dockWidth = useRef(new Animated.Value(256)).current;
  const dockHeight = useRef(new Animated.Value(64)).current;
  const dockTranslateY = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const collapsedOpacity = useRef(new Animated.Value(0)).current;
  const dockIconsScale = useRef(new Animated.Value(1)).current;
  const aiPromptOpacity = useRef(new Animated.Value(0)).current;
  const isCollapsedRef = useRef(false);

  const TAB_WIDTH = 48;
  const GAP = 16;

  // Track active icon name
  const activeRoute = state.routes[state.index];
  let activeIconName = 'home';
  if (activeRoute.name === 'Bookings') activeIconName = 'calendar';
  if (activeRoute.name === 'AI') activeIconName = 'cpu';
  if (activeRoute.name === 'Profile') activeIconName = 'user';

  const isAIMode = activeRoute.name === 'AI';

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: state.index * (TAB_WIDTH + GAP),
        useNativeDriver: false,
        friction: 6,
        tension: 50,
      }),
      Animated.spring(dockWidth, {
        toValue: isAIMode ? SCREEN_WIDTH - 32 : 256,
        bounciness: 8,
        speed: 12,
        useNativeDriver: false,
      }),
      Animated.spring(dockIconsScale, {
        toValue: isAIMode ? 0 : 1,
        bounciness: 8,
        useNativeDriver: false,
      }),
      Animated.timing(aiPromptOpacity, {
        toValue: isAIMode ? 1 : 0,
        duration: 200,
        useNativeDriver: false,
      })
    ]).start();
  }, [state.index, isAIMode]);

  const collapseDock = (shouldCollapse) => {
    if (shouldCollapse === isCollapsedRef.current) return;
    isCollapsedRef.current = shouldCollapse;

    Animated.parallel([
      Animated.spring(dockWidth, {
        toValue: shouldCollapse ? 50 : 256,
        bounciness: 12,
        speed: 12,
        useNativeDriver: false,
      }),
      Animated.spring(dockHeight, {
        toValue: shouldCollapse ? 50 : 64,
        bounciness: 12,
        speed: 12,
        useNativeDriver: false,
      }),
      Animated.spring(dockTranslateY, {
        toValue: shouldCollapse ? 120 : 0,
        bounciness: 8,
        speed: 12,
        useNativeDriver: false,
      }),
      Animated.timing(contentOpacity, {
        toValue: shouldCollapse ? 0 : 1,
        duration: 150,
        useNativeDriver: false,
      }),
      Animated.timing(collapsedOpacity, {
        toValue: shouldCollapse ? 1 : 0,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener('COLLAPSE_DOCK', (shouldCollapse) => {
      collapseDock(shouldCollapse);
    });
    return () => listener.remove();
  }, []);

  return (
    <View style={styles.floatingDockContainer} pointerEvents="box-none">
      <Animated.View style={[styles.shadowWrap, { width: dockWidth, height: dockHeight, transform: [{ translateY: dockTranslateY }] }]}>
        <BlurView
          intensity={isAIMode ? 10 : (isDarkMode ? 25 : 25)}
          tint={isDarkMode ? "dark" : "light"}
          style={[
            styles.floatingDock,
            {
              width: '100%',
              height: '100%',
              backgroundColor: isAIMode ? 'rgba(255, 255, 255, 0.5)' : (isDarkMode ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.5)'),
              borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.5)'
            }
          ]}
        >
          <LinearGradient
            colors={isDarkMode ? [
              'rgba(255,255,255,0.15)',
              'rgba(255,255,255,0.05)',
              'rgba(255,255,255,0.01)',
            ] : [
              'rgba(255,255,255,0.65)',
              'rgba(255,255,255,0.22)',
              'rgba(255,255,255,0.08)',
            ]}
            style={StyleSheet.absoluteFill}
          />

          {/* Expanded Menu Options */}
          <Animated.View style={[styles.tabBarContent, { opacity: contentOpacity, transform: [{ scale: dockIconsScale }] }]} pointerEvents={isAIMode ? 'none' : 'auto'}>
            <Animated.View
              style={[
                styles.activeCircle,
                { backgroundColor: theme.primary },
                { transform: [{ translateX }] }
              ]}
            />

            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key];

              let iconName = 'home';
              if (route.name === 'Bookings') iconName = 'calendar';
              if (route.name === 'AI') iconName = 'cpu';
              if (route.name === 'Profile') iconName = 'user';

              const isFocused = state.index === index;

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

              return (
                <TouchableOpacity
                  key={route.key}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={isFocused ? { selected: true } : {}}
                  accessibilityLabel={options.tabBarAccessibilityLabel}
                  testID={options.tabBarTestID}
                  onPress={onPress}
                  style={styles.dockButton}
                >
                  <Feather
                    name={iconName}
                    size={24}
                    color={isFocused ? '#FFFFFF' : theme.icon}
                  />
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          {/* Collapsed Menu Icon */}
          <Animated.View style={[styles.collapsedContainer, { opacity: collapsedOpacity }]} pointerEvents="none">
            <Feather
              name={activeIconName}
              size={24}
              color={theme.primary}
            />
          </Animated.View>

          {/* AI Prompt Box UI */}
          <Animated.View 
            style={[styles.aiPromptContainer, { opacity: aiPromptOpacity }]} 
            pointerEvents={isAIMode ? 'auto' : 'none'}
          >
            <TouchableOpacity style={styles.aiPlusBtn}>
              <Feather name="plus" size={24} color={isDarkMode ? '#FFF' : '#000'} />
            </TouchableOpacity>
            
            <TextInput
              style={[styles.aiInput, { color: isDarkMode ? '#FFF' : '#000' }]}
              placeholder="Ask Anything"
              placeholderTextColor={isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'}
              multiline={false}
            />
            
            <TouchableOpacity style={styles.aiSendBtn}>
              <Feather name="arrow-up" size={20} color="#FFF" />
            </TouchableOpacity>
          </Animated.View>
        </BlurView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingDockContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  shadowWrap: {
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 50,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
    borderRadius: 999,
    overflow: 'hidden',
  },
  floatingDock: {
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
  },
  tabBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 16,
  },
  dockButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  activeCircle: {
    position: 'absolute',
    left: 8,
    width: 48,
    height: 48,
    borderRadius: 24,
    zIndex: 0,
  },
  collapsedContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiPromptContainer: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    zIndex: 10,
  },
  aiPlusBtn: {
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(32, 138, 239, 0.1)',
    justifyContent: 'center', alignItems: 'center',
  },
  aiInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  aiSendBtn: {
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: '#000',
    justifyContent: 'center', alignItems: 'center',
  },
});
