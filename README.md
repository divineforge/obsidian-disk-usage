# Obsidian Disk Usage Plugin

A powerful Obsidian plugin that helps you analyze and understand your vault's disk usage. Get detailed insights into how your vault space is being used, identify large files, and see comprehensive statistics about your content.

## Features

### Overview Statistics
- **Total Files Count**: See how many files are in your vault
- **Total Vault Size**: View the combined size of all files
- **Real-time Updates**: Statistics update automatically when files are added, modified, or deleted

### File Type Analysis
- **Breakdown by Extension**: See how much space each file type uses
- **Visual Progress Bars**: Easily identify which file types take up the most space
- **Percentage Distribution**: Understand the composition of your vault at a glance
- **File Counts**: Know how many files of each type you have

### Largest Files Detection
- **Top 10 List**: Quickly identify your largest files
- **File Paths**: See exactly where large files are located
- **Size Display**: Clear size information in human-readable format (B, KB, MB, GB, TB)

### Status Bar Integration
- **Quick Overview**: See your total vault size directly in the status bar
- **Always Visible**: Keep track of your vault size without opening the full statistics
- **Toggle Option**: Enable or disable status bar display in settings

### Customization Options
- **Hidden Files**: Choose whether to include or exclude hidden files and folders
- **Status Bar Control**: Show or hide the status bar item
- **Flexible Settings**: Configure the plugin to match your workflow

## Usage

### Opening Statistics

There are three ways to view your disk usage statistics:

1. **Ribbon Icon**: Click the hard drive icon in the left sidebar
2. **Command Palette**: Use the command "Show disk usage statistics"
3. **Status Bar**: Click on the vault size display in the status bar (if enabled)

### Understanding the Statistics Modal

The statistics modal is divided into three main sections:

#### 1. Overview
Shows the total number of files and combined size of your vault.

#### 2. By File Type
Displays a sorted list of file extensions with:
- File extension name
- Percentage of total vault size
- Number of files with that extension
- Total size used by that file type
- Visual progress bar showing relative size

#### 3. Largest Files
Lists the top 10 largest files in your vault with:
- File name
- Full file path
- File size

## Installation

### From Obsidian Community Plugins (Recommended)

1. Open Obsidian Settings
2. Navigate to Community Plugins
3. Click "Browse" and search for "Disk Usage"
4. Click "Install"
5. Enable the plugin in the Community Plugins settings

### Manual Installation

1. Download the latest release from the [GitHub releases page](https://github.com/divineforge/obsidian-disk-usage/releases)
2. Extract the files to your vault's `.obsidian/plugins/obsidian-disk-usage/` directory
3. Reload Obsidian
4. Enable the plugin in the Community Plugins settings

### For Developers

```bash
# Clone the repository
git clone https://github.com/divineforge/obsidian-disk-usage.git

# Install dependencies
npm install

# Build the plugin
npm run build

# For development with auto-rebuild
npm run dev
```

## Settings

Access the plugin settings through Obsidian Settings > Community Plugins > Disk Usage.

### Available Settings

**Show in status bar**
- Display vault size in the status bar
- Default: Enabled

**Include hidden files**
- Include hidden files and folders (starting with .) in calculations
- Default: Disabled
- Useful for seeing complete vault statistics including system files

## Use Cases

### Content Management
- Identify which content types are taking up the most space
- Find opportunities to compress or archive large files
- Monitor vault growth over time

### Performance Optimization
- Locate large files that might slow down sync
- Identify media files that could be optimized
- Clean up unnecessary large attachments

### Organization
- Understand your content distribution
- Find forgotten large files
- Plan storage and backup strategies

## Privacy

This plugin:
- Runs completely locally in your Obsidian vault
- Does not send any data to external servers
- Does not collect or transmit any information
- Only reads file metadata (names, sizes, paths) that you already have access to

## Compatibility

- Minimum Obsidian version: 0.15.0
- Works on Desktop and Mobile
- Compatible with all themes
- No conflicts with other plugins

## Support

### Found a bug?
Please [open an issue](https://github.com/divineforge/obsidian-disk-usage/issues) on GitHub with:
- Description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Your Obsidian version

### Feature requests
We welcome feature requests! Please [open an issue](https://github.com/divineforge/obsidian-disk-usage/issues) with the "enhancement" label.

### Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## License

This plugin is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Author

William Cheong Weelau

## Acknowledgments

Built with the Obsidian Plugin API and inspired by the need to better understand vault storage usage.

---

If you find this plugin helpful, consider:
- Starring the repository on GitHub
- Sharing it with other Obsidian users
- Contributing improvements or translations
