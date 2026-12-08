import { Circle, Path, Rect, Scene } from './primitives'

const GROUND = 'M20 106 H140'

export function NoPatientsScene() {
  return (
    <Scene>
      <Path d={GROUND} />
      <Path d="M86 90 Q86 70 102 70 Q118 70 118 90" order={1} />
      <Circle cx={102} cy={54} r={9} order={2} />
      <Path d="M40 90 Q40 64 62 64 Q84 64 84 90" tone="accent" order={3} />
      <Circle cx={62} cy={44} r={11} tone="accent" order={4} />
    </Scene>
  )
}

export function NoAppointmentsScene() {
  return (
    <Scene>
      <Rect x={36} y={26} width={88} height={72} rx={6} />
      <Path d="M36 46 H124" tone="accent" order={1} />
      <Path d="M58 18 V34 M102 18 V34" tone="accent" order={2} />
      <Path d="M52 62 H64 M74 62 H86 M96 62 H108 M52 78 H64 M74 78 H86" order={3} />
    </Scene>
  )
}

export function NoMessagesScene() {
  return (
    <Scene>
      <Path d="M40 28 H120 a8 8 0 0 1 8 8 V70 a8 8 0 0 1 -8 8 H88 L70 94 V78 H40 a8 8 0 0 1 -8 -8 V36 a8 8 0 0 1 8 -8 Z" />
      <Path d="M46 46 H114" tone="accent" order={1} />
      <Path d="M46 56 H98 M46 66 H80" order={2} />
    </Scene>
  )
}

export function NoDocumentsScene() {
  return (
    <Scene>
      <Path d="M52 18 H92 L112 38 V102 H52 Z" />
      <Path d="M92 18 V38 H112" tone="accent" order={1} />
      <Path d="M64 56 H100 M64 68 H100 M64 80 H88" order={2} />
    </Scene>
  )
}

export function NoResultsScene() {
  return (
    <Scene>
      <Circle cx={72} cy={54} r={28} tone="accent" />
      <Path d="M92 74 L114 98" tone="accent" order={1} />
      <Path d="M62 44 L82 64 M82 44 L62 64" order={2} />
    </Scene>
  )
}

export function NoClaimsScene() {
  return (
    <Scene>
      <Path d="M48 16 H112 V102 L104 96 L96 102 L88 96 L80 102 L72 96 L64 102 L56 96 L48 102 Z" />
      <Path d="M60 34 H100" tone="accent" order={1} />
      <Path d="M60 48 H100 M60 60 H88 M60 72 H94" order={2} />
    </Scene>
  )
}

export function NoLabResultsScene() {
  return (
    <Scene>
      <Path d={GROUND} />
      <Path d="M56 22 V82 a9 9 0 0 0 18 0 V22" />
      <Path d="M52 22 H78" tone="accent" order={1} />
      <Path d="M56 58 H74" tone="accent" order={2} />
      <Path d="M92 34 V82 a9 9 0 0 0 18 0 V34 M88 34 H114" order={3} />
      <Path d="M92 66 H110" tone="accent" order={4} />
    </Scene>
  )
}

export function NoMedicationsScene() {
  return (
    <Scene>
      <Path d={GROUND} />
      <Rect x={46} y={20} width={44} height={14} rx={3} tone="accent" />
      <Path d="M50 34 V98 a4 4 0 0 0 4 4 H82 a4 4 0 0 0 4 -4 V34" order={1} />
      <Rect x={54} y={50} width={28} height={30} rx={3} order={2} />
      <Path d="M68 56 V74 M59 65 H77" tone="accent" order={3} />
      <Circle cx={116} cy={94} r={10} order={4} />
      <Path d="M109 101 L123 87" tone="accent" order={5} />
    </Scene>
  )
}

export function NoTasksScene() {
  return (
    <Scene>
      <Rect x={44} y={22} width={72} height={80} rx={6} />
      <Rect x={62} y={14} width={36} height={14} rx={4} tone="accent" order={1} />
      <Path d="M56 50 L61 55 L69 45" tone="accent" order={2} />
      <Path d="M78 50 H104 M78 72 H104" order={3} />
      <Path d="M56 72 L61 77 L69 67" order={4} />
    </Scene>
  )
}

export function NoNotificationsScene() {
  return (
    <Scene>
      <Path d="M80 22 C62 22 56 38 56 52 V68 L46 84 H114 L104 68 V52 C104 38 98 22 80 22 Z" />
      <Path d="M80 14 V22" tone="accent" order={1} />
      <Path d="M72 92 a8 8 0 0 0 16 0" tone="accent" order={2} />
    </Scene>
  )
}

export function NoDataScene() {
  return (
    <Scene>
      <Path d="M34 22 V98 H130" />
      <Rect x={48} y={68} width={16} height={30} rx={2} order={1} />
      <Rect x={72} y={52} width={16} height={46} rx={2} order={2} />
      <Rect x={96} y={78} width={16} height={20} rx={2} order={3} />
      <Path d="M44 54 L66 42 L90 58 L118 32" tone="accent" order={4} />
    </Scene>
  )
}

export function NoReferralsScene() {
  return (
    <Scene>
      <Rect x={22} y={32} width={40} height={58} rx={4} />
      <Path d="M30 48 H54 M30 60 H54 M30 72 H46" order={1} />
      <Rect x={98} y={32} width={40} height={58} rx={4} order={2} />
      <Path d="M106 48 H130 M106 60 H130 M106 72 H122" order={3} />
      <Path d="M68 62 H92 M85 55 L92 62 L85 69" tone="accent" order={4} />
    </Scene>
  )
}

export function NoBedsScene() {
  return (
    <Scene>
      <Path d={GROUND} />
      <Path d="M30 98 V50" tone="accent" />
      <Path d="M130 98 V78" order={1} />
      <Rect x={30} y={62} width={100} height={16} rx={4} order={2} />
      <Rect x={38} y={50} width={26} height={12} rx={5} tone="accent" order={3} />
    </Scene>
  )
}

export function ErrorScene() {
  return (
    <Scene>
      <Path d="M80 22 L130 100 H30 Z" />
      <Path d="M80 54 V76" tone="accent" order={1} />
      <Circle cx={80} cy={88} r={1.5} tone="accent" order={2} />
    </Scene>
  )
}

export function OfflineScene() {
  return (
    <Scene>
      <Path d="M32 52 a68 68 0 0 1 96 0" />
      <Path d="M48 68 a46 46 0 0 1 64 0" order={1} />
      <Path d="M64 84 a24 24 0 0 1 32 0" order={2} />
      <Circle cx={80} cy={98} r={2.5} tone="accent" order={3} />
      <Path d="M36 20 L124 108" tone="accent" order={4} />
    </Scene>
  )
}

export function NotFoundScene() {
  return (
    <Scene>
      <Path d={GROUND} />
      <Path d="M80 18 V106" />
      <Path d="M50 30 H98 L108 38 L98 46 H50 Z" tone="accent" order={1} />
      <Path d="M110 58 H62 L52 66 L62 74 H110 Z" order={2} />
    </Scene>
  )
}

export function AccessDeniedScene() {
  return (
    <Scene>
      <Rect x={44} y={54} width={72} height={50} rx={8} />
      <Path d="M58 54 V42 a22 22 0 0 1 44 0 V54" tone="accent" order={1} />
      <Circle cx={80} cy={74} r={5} tone="accent" order={2} />
      <Path d="M80 79 V90" order={3} />
    </Scene>
  )
}

export function WelcomeScene() {
  return (
    <Scene>
      <Path
        d="M80 100 C40 74 34 44 54 34 C66 28 76 34 80 44 C84 34 94 28 106 34 C126 44 120 74 80 100 Z"
        tone="accent"
      />
      <Path d="M42 66 H64 L70 52 L82 80 L90 66 H118" order={1} />
    </Scene>
  )
}

export function BookingConfirmedScene() {
  return (
    <Scene>
      <Rect x={36} y={26} width={88} height={72} rx={6} />
      <Path d="M36 46 H124" order={1} />
      <Path d="M58 18 V34 M102 18 V34" order={2} />
      <Path d="M60 72 L74 86 L102 58" tone="accent" order={3} />
    </Scene>
  )
}

export function PaymentCompleteScene() {
  return (
    <Scene>
      <Rect x={28} y={30} width={100} height={64} rx={8} />
      <Path d="M28 50 H128" order={1} />
      <Path d="M40 80 H64" order={2} />
      <Circle cx={118} cy={88} r={16} tone="accent" order={3} />
      <Path d="M110 88 L116 94 L127 82" tone="accent" order={4} />
    </Scene>
  )
}
