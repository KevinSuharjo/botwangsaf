const { SpeedTestService } = require("@ginkohub/speedtest-js");

module.exports = {
    name: "speedtest",
    aliases: ["speed"],
    category: "information",
    code: async (ctx) => {
        try {
            const cmdText = "speedtest-cli";
            const loadingMsg = await ctx.reply(`\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nRetrieving client information...\`\`\``);

            const service = new SpeedTestService();
            await service.fetchClientInfo();

            await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nFinding the best server...\`\`\``);
            const bestServer = await service.findBestServer();

            await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nTesting latency...\`\`\``);
            const latencySpeed = (await service.testLatency(bestServer, 5)).latency;

            await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nTesting download speed...\`\`\``);
            const downloadSpeed = await service.testDownload(bestServer, null, {
                threads: 4,
                duration: 10000
            });

            await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nTesting upload speed...\`\`\``);
            const uploadSpeed = await service.testUpload(bestServer, null, {
                duration: 10000
            });

            const response = `nekonyaww@nekoserver:~$ ${cmdText}\n` +
                `Hosted by: ${bestServer.sponsor} (${bestServer.name})\n\n` +
                `- Latency: ${latencySpeed.toFixed(2)} ms\n` +
                `- Download: ${tools.msg.formatSize(downloadSpeed, true)}/s\n` +
                `- Upload: ${tools.msg.formatSize(uploadSpeed, true)}/s\n\n` +
                `nekonyaww@nekoserver:$`;

            await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`${response}\`\`\``);
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};