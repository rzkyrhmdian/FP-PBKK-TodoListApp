import React, { useId } from 'react';
import Svg, {
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';

interface TodoFlowIconProps {
  size?: number;
}

interface TodoFlowLogoProps {
  width?: number;
  isDark?: boolean;
}

export const TodoFlowIcon: React.FC<TodoFlowIconProps> = ({ size = 40 }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const baseId = `tf-icon-base-${uid}`;
  const checkTopId = `tf-icon-check-${uid}`;
  const midFoldId = `tf-icon-mid-${uid}`;
  const crestId = `tf-icon-crest-${uid}`;
  const tailId = `tf-icon-tail-${uid}`;
  const tailSheenId = `tf-icon-sheen-${uid}`;
  const clipId = `tf-icon-clip-${uid}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 512 512" fill="none">
      <Defs>
        <LinearGradient
          id={baseId}
          x1="60"
          y1="260"
          x2="452"
          y2="250"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#3524B8" />
          <Stop offset="32%" stopColor="#4B28CC" />
          <Stop offset="65%" stopColor="#7B3FE4" />
          <Stop offset="100%" stopColor="#C987FA" />
        </LinearGradient>

        <LinearGradient
          id={checkTopId}
          x1="72"
          y1="224"
          x2="310"
          y2="176"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#4A36D4" />
          <Stop offset="45%" stopColor="#6B37E6" />
          <Stop offset="82%" stopColor="#A64BF4" />
          <Stop offset="100%" stopColor="#B965F8" />
        </LinearGradient>

        <LinearGradient
          id={midFoldId}
          x1="210"
          y1="255"
          x2="385"
          y2="310"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#3F21B5" />
          <Stop offset="48%" stopColor="#6430D9" />
          <Stop offset="100%" stopColor="#9A5BF0" />
        </LinearGradient>

        <LinearGradient
          id={crestId}
          x1="175"
          y1="230"
          x2="380"
          y2="275"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#5B34DC" />
          <Stop offset="45%" stopColor="#9447F0" />
          <Stop offset="100%" stopColor="#B86CF8" />
        </LinearGradient>

        <LinearGradient
          id={tailId}
          x1="295"
          y1="330"
          x2="454"
          y2="245"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#7E52E8" />
          <Stop offset="55%" stopColor="#B778F6" />
          <Stop offset="100%" stopColor="#E4A8FF" />
        </LinearGradient>

        <LinearGradient
          id={tailSheenId}
          x1="340"
          y1="312"
          x2="452"
          y2="244"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#A46DF2" stopOpacity="0.25" />
          <Stop offset="60%" stopColor="#D093FB" stopOpacity="0.85" />
          <Stop offset="100%" stopColor="#EEBAFF" stopOpacity="1" />
        </LinearGradient>

        <ClipPath id={clipId}>
          <Path d="M 60 254 L 94 220 L 146 272 L 222 192 C 254 159 298 156 328 184 C 350 205 352 246 372 259 C 386 268 400 247 418 242 C 434 238 446 242 454 250 C 436 286 408 322 368 334 C 330 346 298 326 272 296 C 256 277 240 271 224 277 C 210 282 194 297 146 344 Z" />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${clipId})`}>
        <Path
          d="M 60 254 L 94 220 L 146 272 L 222 192 C 254 159 298 156 328 184 C 350 205 352 246 372 259 C 386 268 400 247 418 242 C 434 238 446 242 454 250 C 436 286 408 322 368 334 C 330 346 298 326 272 296 C 256 277 240 271 224 277 C 210 282 194 297 146 344 Z"
          fill={`url(#${baseId})`}
        />
        <Path
          d="M 60 254 L 94 220 L 146 272 L 222 192 C 254 159 298 156 328 184 C 344 199 351 224 360 242 C 340 218 318 190 288 189 C 262 188 238 205 212 232 L 146 300 L 76 238 Z"
          fill={`url(#${checkTopId})`}
        />
        <Path
          d="M 146 312 L 214 242 C 244 211 278 196 308 214 C 334 230 344 268 370 282 C 392 293 414 274 434 252 L 456 250 C 438 292 406 330 364 338 C 324 345 294 322 268 292 C 252 273 236 268 218 278 L 146 346 Z"
          fill={`url(#${midFoldId})`}
        />
        <Path
          d="M 218 196 C 254 160 298 158 328 186 C 350 207 354 246 376 260 C 394 271 410 254 426 244 C 414 264 396 290 368 296 C 338 302 320 270 298 242 C 280 219 258 214 234 228 C 216 239 196 260 146 310 L 146 272 Z"
          fill={`url(#${crestId})`}
          opacity={0.92}
        />
        <Path
          d="M 318 328 C 344 340 376 334 402 310 C 424 290 440 268 454 250 C 444 241 430 238 416 243 C 398 249 384 274 366 286 C 348 298 326 306 304 316 C 309 321 313 325 318 328 Z"
          fill={`url(#${tailId})`}
        />
        <Path
          d="M 352 332 C 384 328 416 298 454 250 C 446 243 436 240 426 242 C 406 266 382 308 352 332 Z"
          fill={`url(#${tailSheenId})`}
        />
      </G>
    </Svg>
  );
};

export const TodoFlowLogo: React.FC<TodoFlowLogoProps> = ({
  width = 180,
  isDark = false,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const baseId = `tf-logo-base-${uid}`;
  const checkTopId = `tf-logo-check-${uid}`;
  const midFoldId = `tf-logo-mid-${uid}`;
  const crestId = `tf-logo-crest-${uid}`;
  const tailId = `tf-logo-tail-${uid}`;
  const tailSheenId = `tf-logo-sheen-${uid}`;
  const clipId = `tf-logo-clip-${uid}`;

  const height = Math.round((width * 360) / 560);
  const wordmarkFill = isDark ? '#F1F5F9' : '#11153A';

  return (
    <Svg width={width} height={height} viewBox="0 0 560 360" fill="none">
      <Defs>
        <LinearGradient
          id={baseId}
          x1="84"
          y1="150"
          x2="476"
          y2="140"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#3524B8" />
          <Stop offset="32%" stopColor="#4B28CC" />
          <Stop offset="65%" stopColor="#7B3FE4" />
          <Stop offset="100%" stopColor="#C987FA" />
        </LinearGradient>

        <LinearGradient
          id={checkTopId}
          x1="96"
          y1="114"
          x2="334"
          y2="66"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#4A36D4" />
          <Stop offset="45%" stopColor="#6B37E6" />
          <Stop offset="82%" stopColor="#A64BF4" />
          <Stop offset="100%" stopColor="#B965F8" />
        </LinearGradient>

        <LinearGradient
          id={midFoldId}
          x1="234"
          y1="145"
          x2="409"
          y2="200"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#3F21B5" />
          <Stop offset="48%" stopColor="#6430D9" />
          <Stop offset="100%" stopColor="#9A5BF0" />
        </LinearGradient>

        <LinearGradient
          id={crestId}
          x1="199"
          y1="120"
          x2="404"
          y2="165"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#5B34DC" />
          <Stop offset="45%" stopColor="#9447F0" />
          <Stop offset="100%" stopColor="#B86CF8" />
        </LinearGradient>

        <LinearGradient
          id={tailId}
          x1="319"
          y1="220"
          x2="478"
          y2="135"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#7E52E8" />
          <Stop offset="55%" stopColor="#B778F6" />
          <Stop offset="100%" stopColor="#E4A8FF" />
        </LinearGradient>

        <LinearGradient
          id={tailSheenId}
          x1="364"
          y1="202"
          x2="476"
          y2="134"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#A46DF2" stopOpacity="0.25" />
          <Stop offset="60%" stopColor="#D093FB" stopOpacity="0.85" />
          <Stop offset="100%" stopColor="#EEBAFF" stopOpacity="1" />
        </LinearGradient>

        <ClipPath id={clipId}>
          <Path d="M 84 144 L 118 110 L 170 162 L 246 82 C 278 49 322 46 352 74 C 374 95 376 136 396 149 C 410 158 424 137 442 132 C 458 128 470 132 478 140 C 460 176 432 212 392 224 C 354 236 322 216 296 186 C 280 167 264 161 248 167 C 234 172 218 187 170 234 Z" />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${clipId})`}>
        <Path
          d="M 84 144 L 118 110 L 170 162 L 246 82 C 278 49 322 46 352 74 C 374 95 376 136 396 149 C 410 158 424 137 442 132 C 458 128 470 132 478 140 C 460 176 432 212 392 224 C 354 236 322 216 296 186 C 280 167 264 161 248 167 C 234 172 218 187 170 234 Z"
          fill={`url(#${baseId})`}
        />
        <Path
          d="M 84 144 L 118 110 L 170 162 L 246 82 C 278 49 322 46 352 74 C 368 89 375 114 384 132 C 364 108 342 80 312 79 C 286 78 262 95 236 122 L 170 190 L 100 128 Z"
          fill={`url(#${checkTopId})`}
        />
        <Path
          d="M 170 202 L 238 132 C 268 101 302 86 332 104 C 358 120 368 158 394 172 C 416 183 438 164 458 142 L 480 140 C 462 182 430 220 388 228 C 348 235 318 212 292 182 C 276 163 260 158 242 168 L 170 236 Z"
          fill={`url(#${midFoldId})`}
        />
        <Path
          d="M 242 86 C 278 50 322 48 352 76 C 374 97 378 136 400 150 C 418 161 434 144 450 134 C 438 154 420 180 392 186 C 362 192 344 160 322 132 C 304 109 282 104 258 118 C 240 129 220 150 170 200 L 170 162 Z"
          fill={`url(#${crestId})`}
          opacity={0.92}
        />
        <Path
          d="M 342 218 C 368 230 400 224 426 200 C 448 180 464 158 478 140 C 468 131 454 128 440 133 C 422 139 408 164 390 176 C 372 188 350 196 328 206 C 333 211 337 215 342 218 Z"
          fill={`url(#${tailId})`}
        />
        <Path
          d="M 376 222 C 408 218 440 188 478 140 C 470 133 460 130 450 132 C 430 156 406 198 376 222 Z"
          fill={`url(#${tailSheenId})`}
        />
      </G>

      <SvgText
        x="280"
        y="315"
        textAnchor="middle"
        fill={wordmarkFill}
        fontSize="88"
        letterSpacing="-2.5"
      >
        <TSpan fontWeight="400">todo</TSpan>
        <TSpan fontWeight="800">flow</TSpan>
      </SvgText>
    </Svg>
  );
};
