const os = require("node:os");

module.exports = {
    name: "server",
    category: "information",
    code: async (ctx) => {
        try {
            const totalMem = os.totalmem();
            const freeMem = os.freemem();
            const usedMem = totalMem - freeMem;
            const cpus = os.cpus();
            const cmdText = "neofetch --stdout"; // Atau bisa diganti dengan command info lain seperti 'uname -a'

            let text = `nekonyaww@nekoserver:~$ ${cmdText}\n` +
                `- OS: ${os.type()} (${os.platform()})\n` +
                `- Arch: ${os.arch()}\n` +
                `- Release: ${os.release()}\n` +
                `- Hostname: ${os.hostname()}\n\n` +
                `- Memory Used: ${tools.msg.formatSize(usedMem)}\n` +
                `- Memory Free: ${tools.msg.formatSize(freeMem)}\n` +
                `- Memory Total: ${tools.msg.formatSize(totalMem)}\n\n` +
                `- CPU Model: ${cpus[0].model}\n` +
                `- CPU Speed: ${cpus[0].speed} MHz\n` +
                `- CPU Cores: ${cpus.length}\n` +
                `- Load Average: ${os.loadavg().map(avg => avg.toFixed(2)).join(", ")}\n\n` +
                `- Node.js Version: ${process.version}\n` +
                `- Exec Path: ${process.execPath}\n` +
                `- PID: ${process.pid}\n` +
                `- Bot Uptime: ${tools.msg.convertMsToDuration(Date.now() - ctx.me.readyAt)}\n\n` +
                `nekonyaww@nekoserver:$`;

            await ctx.reply(`\`\`\`${text}\`\`\``);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};