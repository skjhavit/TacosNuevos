#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

# Icon sizes required for iOS
SIZES = [
    (40, "20x20@2x.png"),
    (60, "20x20@3x.png"),
    (58, "29x29@2x.png"),
    (87, "29x29@3x.png"),
    (80, "40x40@2x.png"),
    (120, "40x40@3x.png"),
    (120, "60x60@2x.png"),
    (180, "60x60@3x.png"),
    (1024, "1024x1024.png"),
]

# Tacos Nuevos colors
BG_COLOR = "#D32F2F"  # Bold red
TEXT_COLOR = "#FFD54F"  # Golden yellow
ACCENT_COLOR = "#FF6B35"  # Vibrant orange

output_dir = "ios/POCApp/Images.xcassets/AppIcon.appiconset"

def create_icon(size, filename):
    # Create image with red background
    img = Image.new('RGB', (size, size), BG_COLOR)
    draw = ImageDraw.Draw(img)

    # Draw orange circle in center
    margin = size // 8
    draw.ellipse([margin, margin, size-margin, size-margin], fill=ACCENT_COLOR)

    # Add text "TN" (Tacos Nuevos)
    try:
        # Try to use a bold system font
        font_size = int(size * 0.4)
        try:
            font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
        except:
            font = ImageFont.truetype("/System/Library/Fonts/SFNSDisplay.ttf", font_size)
    except:
        font = ImageFont.load_default()

    text = "🌮"
    # Get text bounding box
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    # Center the text
    x = (size - text_width) // 2
    y = (size - text_height) // 2 - bbox[1]

    # Draw taco emoji or TN text
    if size >= 120:
        # For larger icons, try emoji
        try:
            # Try Apple Color Emoji font for emoji
            emoji_font = ImageFont.truetype("/System/Library/Fonts/Apple Color Emoji.ttc", int(size * 0.5))
            emoji_text = "🌮"
            bbox = draw.textbbox((0, 0), emoji_text, font=emoji_font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
            x = (size - text_width) // 2
            y = (size - text_height) // 2 - bbox[1]
            draw.text((x, y), emoji_text, font=emoji_font, fill=TEXT_COLOR)
        except:
            # Fallback to TN text
            draw.text((x, y), "TN", font=font, fill=TEXT_COLOR)
    else:
        # For smaller icons, use TN text
        tn_font_size = int(size * 0.5)
        try:
            tn_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", tn_font_size)
        except:
            tn_font = font

        bbox = draw.textbbox((0, 0), "TN", font=tn_font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        x = (size - text_width) // 2
        y = (size - text_height) // 2 - bbox[1]
        draw.text((x, y), "TN", font=tn_font, fill=TEXT_COLOR, stroke_width=max(1, size//80))

    # Save the image
    filepath = os.path.join(output_dir, filename)
    img.save(filepath, "PNG")
    print(f"Created {filename} ({size}x{size})")

# Create all icon sizes
for size, filename in SIZES:
    create_icon(size, filename)

print("\n✅ All app icons created successfully!")
print("📱 Icon theme: Tacos Nuevos (Red circle with taco emoji/TN)")
