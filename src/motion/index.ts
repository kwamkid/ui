// @kwamkid/ui/motion — core primitives. No animation engine needed (CSS + React only).
// Engine-backed parts have their own entries so an app installs only what it uses:
//   @kwamkid/ui/motion/sheet  (needs @base-ui/react)
//   @kwamkid/ui/motion/overlay (needs @base-ui/react): Popover, Menu, Tooltip, SideDrawer
//   @kwamkid/ui/motion/list   (needs motion)
//   @kwamkid/ui/motion/toast  (needs sonner)
//   @kwamkid/ui/motion/number (needs @number-flow/react)
// Styles: import "@kwamkid/ui/motion.css" once in the root layout.
export { motionMs, motionEase, motionDistance, NAV_FORWARD, NAV_BACK, type MotionToken, type MotionEase } from "./tokens";
export { usePrefersReducedMotion, setMotionPreference } from "./reduced-motion";
export { haptic, setHapticsBridge, setHapticsEnabled, type HapticKind } from "./haptics";
export { Pressable, PRESSABLE_CLASS } from "./pressable";
export { Reveal, type RevealVariant } from "./reveal";
export { Collapse } from "./collapse";
export { FadeSwap, Skeleton } from "./fade-swap";
export { PageTransition, navigateWithTransition, supportsPageTransition } from "./page-transition";
export { TabIndicator } from "./tab-indicator";
export {
  Switch, SwitchRow, Checkbox, RadioGroup, SegmentedControl, AccordionItem, ChevronDown,
  Progress, Spinner, CountBadge, SuccessCheck, useShake,
  type SwitchProps, type ChoiceOption,
} from "./controls";
export { CountUp, ProgressRing, SwipeConfirm, useReplay } from "./feedback";
export { successCheck, confetti } from "./celebrate";
