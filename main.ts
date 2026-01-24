import { App, Modal, Notice, Plugin, PluginSettingTab, Setting, TFile } from 'obsidian';

interface DiskUsageSettings {
	showInStatusBar: boolean;
	includeHiddenFiles: boolean;
}

const DEFAULT_SETTINGS: DiskUsageSettings = {
	showInStatusBar: true,
	includeHiddenFiles: false
}

interface FileTypeStats {
	count: number;
	size: number;
}

interface VaultStats {
	totalFiles: number;
	totalSize: number;
	fileTypes: Map<string, FileTypeStats>;
	largestFiles: Array<{ name: string; size: number; path: string }>;
}

export default class DiskUsagePlugin extends Plugin {
	settings: DiskUsageSettings;
	statusBarItem: HTMLElement | null = null;

	async onload() {
		await this.loadSettings();

		// Add ribbon icon
		this.addRibbonIcon('hard-drive', 'View Disk Usage', () => {
			this.showDiskUsageModal();
		});

		// Add command
		this.addCommand({
			id: 'show-disk-usage',
			name: 'Show disk usage statistics',
			callback: () => {
				this.showDiskUsageModal();
			}
		});

		// Add status bar item
		if (this.settings.showInStatusBar) {
			this.statusBarItem = this.addStatusBarItem();
			this.updateStatusBar();
		}

		// Add settings tab
		this.addSettingTab(new DiskUsageSettingTab(this.app, this));

		// Update status bar when vault changes
		this.registerEvent(
			this.app.vault.on('create', () => this.updateStatusBar())
		);
		this.registerEvent(
			this.app.vault.on('delete', () => this.updateStatusBar())
		);
		this.registerEvent(
			this.app.vault.on('modify', () => this.updateStatusBar())
		);
	}

	async showDiskUsageModal() {
		new Notice('Calculating disk usage...');
		const stats = await this.calculateVaultStats();
		new DiskUsageModal(this.app, stats).open();
	}

	async calculateVaultStats(): Promise<VaultStats> {
		const files = this.app.vault.getFiles();
		const stats: VaultStats = {
			totalFiles: 0,
			totalSize: 0,
			fileTypes: new Map(),
			largestFiles: []
		};

		const fileStats: Array<{ name: string; size: number; path: string }> = [];

		for (const file of files) {
			// Skip hidden files if setting is disabled
			if (!this.settings.includeHiddenFiles && file.path.split('/').some(part => part.startsWith('.'))) {
				continue;
			}

			const stat = await this.app.vault.adapter.stat(file.path);
			if (!stat) continue;

			const size = stat.size;
			stats.totalFiles++;
			stats.totalSize += size;

			// Track by extension
			const ext = file.extension || 'no extension';
			const typeStats = stats.fileTypes.get(ext) || { count: 0, size: 0 };
			typeStats.count++;
			typeStats.size += size;
			stats.fileTypes.set(ext, typeStats);

			// Track for largest files
			fileStats.push({ name: file.name, size, path: file.path });
		}

		// Sort and get top 10 largest files
		fileStats.sort((a, b) => b.size - a.size);
		stats.largestFiles = fileStats.slice(0, 10);

		return stats;
	}

	async updateStatusBar() {
		if (!this.statusBarItem) return;

		const files = this.app.vault.getFiles();
		let totalSize = 0;

		for (const file of files) {
			if (!this.settings.includeHiddenFiles && file.path.split('/').some(part => part.startsWith('.'))) {
				continue;
			}
			const stat = await this.app.vault.adapter.stat(file.path);
			if (stat) totalSize += stat.size;
		}

		this.statusBarItem.setText(`Vault: ${this.formatSize(totalSize)}`);
	}

	formatSize(bytes: number): string {
		if (bytes === 0) return '0 B';
		const k = 1024;
		const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);

		// Update status bar visibility
		if (this.settings.showInStatusBar && !this.statusBarItem) {
			this.statusBarItem = this.addStatusBarItem();
			this.updateStatusBar();
		} else if (!this.settings.showInStatusBar && this.statusBarItem) {
			this.statusBarItem.remove();
			this.statusBarItem = null;
		}
	}
}

class DiskUsageModal extends Modal {
	stats: VaultStats;

	constructor(app: App, stats: VaultStats) {
		super(app);
		this.stats = stats;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass('disk-usage-modal');

		// Title
		contentEl.createEl('h2', { text: 'Vault Disk Usage Statistics' });

		// Overview section
		const overviewDiv = contentEl.createDiv({ cls: 'disk-usage-section' });
		overviewDiv.createEl('h3', { text: 'Overview' });

		const overviewStats = overviewDiv.createDiv({ cls: 'disk-usage-stats' });
		overviewStats.createEl('div', {
			cls: 'disk-usage-stat-item',
			text: `Total Files: ${this.stats.totalFiles.toLocaleString()}`
		});
		overviewStats.createEl('div', {
			cls: 'disk-usage-stat-item',
			text: `Total Size: ${this.formatSize(this.stats.totalSize)}`
		});

		// File types section
		const fileTypesDiv = contentEl.createDiv({ cls: 'disk-usage-section' });
		fileTypesDiv.createEl('h3', { text: 'By File Type' });

		// Sort file types by size
		const sortedTypes = Array.from(this.stats.fileTypes.entries())
			.sort((a, b) => b[1].size - a[1].size);

		const fileTypesContainer = fileTypesDiv.createDiv({ cls: 'disk-usage-file-types' });

		for (const [ext, typeStats] of sortedTypes) {
			const percentage = (typeStats.size / this.stats.totalSize * 100).toFixed(1);
			const typeDiv = fileTypesContainer.createDiv({ cls: 'disk-usage-type-item' });

			const typeHeader = typeDiv.createDiv({ cls: 'disk-usage-type-header' });
			typeHeader.createEl('span', {
				cls: 'disk-usage-type-ext',
				text: `.${ext}`
			});
			typeHeader.createEl('span', {
				cls: 'disk-usage-type-percentage',
				text: `${percentage}%`
			});

			const typeDetails = typeDiv.createDiv({ cls: 'disk-usage-type-details' });
			typeDetails.createEl('span', { text: `${typeStats.count} files` });
			typeDetails.createEl('span', { text: this.formatSize(typeStats.size) });

			// Progress bar
			const progressBar = typeDiv.createDiv({ cls: 'disk-usage-progress' });
			const progressFill = progressBar.createDiv({ cls: 'disk-usage-progress-fill' });
			progressFill.style.width = `${percentage}%`;
		}

		// Largest files section
		if (this.stats.largestFiles.length > 0) {
			const largestDiv = contentEl.createDiv({ cls: 'disk-usage-section' });
			largestDiv.createEl('h3', { text: 'Largest Files' });

			const largestContainer = largestDiv.createDiv({ cls: 'disk-usage-largest-files' });

			for (const file of this.stats.largestFiles) {
				const fileDiv = largestContainer.createDiv({ cls: 'disk-usage-file-item' });

				const fileName = fileDiv.createDiv({ cls: 'disk-usage-file-name' });
				fileName.createEl('span', {
					text: file.name,
					cls: 'disk-usage-file-name-text'
				});

				const filePath = fileDiv.createDiv({
					cls: 'disk-usage-file-path',
					text: file.path
				});

				fileDiv.createEl('span', {
					cls: 'disk-usage-file-size',
					text: this.formatSize(file.size)
				});
			}
		}

		// Close button
		const buttonDiv = contentEl.createDiv({ cls: 'disk-usage-button-container' });
		const closeButton = buttonDiv.createEl('button', { text: 'Close' });
		closeButton.addEventListener('click', () => this.close());
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}

	formatSize(bytes: number): string {
		if (bytes === 0) return '0 B';
		const k = 1024;
		const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
	}
}

class DiskUsageSettingTab extends PluginSettingTab {
	plugin: DiskUsagePlugin;

	constructor(app: App, plugin: DiskUsagePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'Disk Usage Settings' });

		new Setting(containerEl)
			.setName('Show in status bar')
			.setDesc('Display vault size in the status bar')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.showInStatusBar)
				.onChange(async (value) => {
					this.plugin.settings.showInStatusBar = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Include hidden files')
			.setDesc('Include hidden files and folders (starting with .) in calculations')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.includeHiddenFiles)
				.onChange(async (value) => {
					this.plugin.settings.includeHiddenFiles = value;
					await this.plugin.saveSettings();
					this.plugin.updateStatusBar();
				}));
	}
}
