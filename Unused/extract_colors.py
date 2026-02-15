"""
Color Extraction Tool for FRBSF Charts
Extract exact hex colors from chart images

Install: pip install Pillow numpy
Usage: python extract_colors.py
"""

from PIL import Image
import numpy as np
from collections import Counter

def rgb_to_hex(rgb):
    """Convert RGB tuple to hex color code"""
    return '#{:02x}{:02x}{:02x}'.format(rgb[0], rgb[1], rgb[2])

def extract_dominant_colors(image_path, num_colors=10):
    """Extract dominant colors from an image"""
    # Open image
    img = Image.open(image_path)
    
    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Resize for faster processing
    img = img.resize((150, 150))
    
    # Get pixel data
    pixels = np.array(img).reshape(-1, 3)
    
    # Remove white/near-white pixels (background)
    pixels = pixels[~np.all(pixels > 240, axis=1)]
    
    # Remove black/near-black pixels (text)
    pixels = pixels[~np.all(pixels < 20, axis=1)]
    
    # Count colors
    pixel_tuples = [tuple(p) for p in pixels]
    color_counts = Counter(pixel_tuples)
    
    # Get most common colors
    most_common = color_counts.most_common(num_colors)
    
    return [(rgb_to_hex(color), count) for color, count in most_common]

def analyze_frbsf_charts():
    """Analyze all FRBSF chart images"""
    import os
    
    image_dir = "sample_images"
    
    if not os.path.exists(image_dir):
        print(f"Directory '{image_dir}' not found!")
        return
    
    print("=" * 60)
    print("FRBSF Chart Color Analysis")
    print("=" * 60)
    
    for filename in os.listdir(image_dir):
        if filename.endswith(('.webp', '.png', '.jpg', '.jpeg')):
            filepath = os.path.join(image_dir, filename)
            print(f"\n📊 {filename}")
            print("-" * 60)
            
            try:
                colors = extract_dominant_colors(filepath, num_colors=8)
                
                for i, (hex_color, count) in enumerate(colors, 1):
                    # Create color bar visualization
                    bar_length = min(40, count // 100)
                    bar = "█" * bar_length
                    print(f"{i}. {hex_color}  {bar}  ({count:,} pixels)")
                
            except Exception as e:
                print(f"Error processing {filename}: {e}")
    
    print("\n" + "=" * 60)
    print("💡 Tips:")
    print("- Look for the most prominent non-white/black colors")
    print("- Compare with your chart legends to identify components")
    print("- Update colors in frontend/src/services/frbsfTemplates.js")
    print("=" * 60)

def interactive_color_picker():
    """Interactive color picker for specific coordinates"""
    import os
    
    image_dir = "sample_images"
    files = [f for f in os.listdir(image_dir) if f.endswith(('.webp', '.png', '.jpg', '.jpeg'))]
    
    if not files:
        print("No images found!")
        return
    
    print("\nAvailable images:")
    for i, f in enumerate(files, 1):
        print(f"{i}. {f}")
    
    try:
        choice = int(input("\nSelect image number: ")) - 1
        if choice < 0 or choice >= len(files):
            print("Invalid choice!")
            return
        
        filepath = os.path.join(image_dir, files[choice])
        img = Image.open(filepath)
        
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        print(f"\nImage size: {img.size[0]}x{img.size[1]}")
        print("Enter coordinates to sample color (or 'q' to quit)")
        
        while True:
            coords = input("\nEnter x,y coordinates (e.g., 100,200): ").strip()
            
            if coords.lower() == 'q':
                break
            
            try:
                x, y = map(int, coords.split(','))
                rgb = img.getpixel((x, y))
                hex_color = rgb_to_hex(rgb)
                print(f"Color at ({x}, {y}): RGB{rgb} = {hex_color}")
            except Exception as e:
                print(f"Error: {e}")
    
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("\n🎨 FRBSF Chart Color Extraction Tool\n")
    print("1. Analyze all charts (automatic)")
    print("2. Interactive color picker (manual)")
    print("3. Exit")
    
    choice = input("\nSelect option: ").strip()
    
    if choice == "1":
        analyze_frbsf_charts()
    elif choice == "2":
        interactive_color_picker()
    else:
        print("Goodbye!")
