# Digital Panchakarma Design System

## Color Palette

### Primary Palette
- **wellness-900:** #0F3F2C
- **wellness-800:** #175C42
- **wellness-700:** #1F7C52
- **wellness-600:** #24905C
- **wellness-500:** #43B281
- **wellness-300:** #8BD6B1
- **wellness-100:** #DCF5E6
- **wellness-50:** #F5FBF6

### Secondary Palette
- **sage-900:** #245B45
- **sage-700:** #376A58
- **sage-500:** #5AA87C
- **sage-300:** #A8DAC1
- **sage-100:** #E9F6EE

- **teal-600:** #139A8F
- **teal-400:** #39C2B4
- **teal-200:** #B9EEE8

- **surface:** #FFFFFF
- **surface-soft:** #F7FBF8
- **border-light:** #D9E8DE
- **text-strong:** #13392E
- **text-muted:** #556B64
- **accent-yellow:** #F7C96B
- **accent-olive:** #B1D4A2

## Typography

### Font Family
- Primary font: `Inter`, `ui-sans-serif`, `system-ui`, `sans-serif`
- Fallbacks: `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`

### Font Weight Pattern
- **Display / Hero headings:** `font-extrabold` / `font-bold` (700–800)
- **Section headings:** `font-semibold` (600)
- **Subheaders:** `font-medium` (500)
- **Body text:** `font-normal` (400)
- **Button and label text:** `font-semibold` (600)

### Hierarchy
- Hero title: `text-4xl` / `text-5xl` on large screens
- Section title: `text-2xl` / `text-3xl`
- Card title: `text-xl`
- Body copy: `text-base` / `text-sm`
- Micro labels: `text-sm` / `text-xs`

## Component Styles

### Border radius
- **Rounded corner base:** `1.25rem` (20px)
- **Cards and panels:** `1.75rem` (28px)
- **Buttons and pills:** `1rem` (16px)
- **Soft radius:** `2rem` (32px) for hero sections and large containers

### Box shadows
- **Primary card shadow:** `0 24px 80px rgba(15, 110, 90, 0.10)`
- **Elevated modal / hero shadow:** `0 20px 60px rgba(15, 110, 90, 0.12)`
- **Subtle card shadow:** `0 10px 30px rgba(17, 61, 44, 0.08)`

### Button tokens
- **Primary button:**
  - Background: `bg-wellness-700`
  - Text: `text-white`
  - Hover: `hover:bg-wellness-800`
  - Shadow: `shadow-wellness`
  - Shape: `rounded-xl`
- **Secondary button:**
  - Background: `bg-teal-500`
  - Text: `text-white`
  - Hover: `hover:bg-teal-600`
  - Shape: `rounded-xl`
- **Ghost button:**
  - Background: `bg-white`
  - Border: `border border-wellness-100`
  - Text: `text-wellness-700`
  - Hover: `hover:bg-wellness-50`

## Utility class patterns
- **Page wrapper:** `bg-surface-soft text-text-strong min-h-screen`
- **Card base:** `bg-surface rounded-[28px] shadow-card border border-border-light`
- **Hero panel:** `bg-gradient-to-br from-wellness-50 via-sage-100 to-teal-50 rounded-[32px]` 
- **Metric pill:** `rounded-full px-4 py-2 text-sm font-semibold`
- **Progress bar container:** `bg-sage-100 rounded-full h-3`
- **Progress fill:** `bg-wellness-600 rounded-full`

## Notes
- Keep the interface airy with generous padding and large white surfaces.
- Maintain a premium wellness aesthetic using soft gradients, deep green accents, and muted teal highlights.
- Use subtle drop shadows and gentle rounded corners throughout for calm, premium visual weight.
- Ensure charts use calming palette accents and easy-to-read labels.
