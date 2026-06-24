// commands/tool/tailscale.js
const { exec } = require("child_process");
const { promisify } = require("util");
const execPromise = promisify(exec);

module.exports = {
    name: "tailscale",
    aliases: ["ts"],
    category: "tool",
    permissions: {
        admin: false,
        botAdmin: false,
        coin: 0,
        group: false,
        owner: true,
        premium: false,
        private: false,
        restrict: false
    },
    code: async (ctx) => {
        try {
            // Fallback checks to extract arguments from various framework structures
            let args = [];
            if (ctx.args && Array.isArray(ctx.args)) {
                args = ctx.args;
            } else if (ctx.text) {
                args = ctx.text.split(" ").slice(1);
            } else if (ctx.body) {
                args = ctx.body.split(" ").slice(1);
            }

            const subCommand = args[0] ? args[0].toLowerCase().trim() : "";

            if (subCommand === "device" || subCommand === "devices") {
                // SCENARIO 2: Show the list of connected devices
                const cmdText = "tailscale status";
                const loadingMsg = await ctx.reply(`\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nExecuting command...\`\`\``);

                try {
                    const { stdout, stderr } = await execPromise(cmdText);
                    
                    if (stderr) {
                        return await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nStderr: ${stderr}\nnekonyaww@nekoserver:~$\`\`\``);
                    }

                    let response = `nekonyaww@nekoserver:~$ ${cmdText}\n\n${stdout.trim()}\n\nnekonyaww@nekoserver:$`;
                    return await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`${response}\`\`\``);

                } catch (execError) {
                    const errorOutput = execError.stdout || execError.stderr || execError.message;
                    return await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nError: ${errorOutput.trim()}\nnekonyaww@nekoserver:~$\`\`\``);
                }

            } else {
                // SCENARIO 1: Show only the server's own local status and IPs
                const cmdText = "tailscale ip && tailscale status --peers=false";
                const loadingMsg = await ctx.reply(`\`\`\`nekonyaww@nekoserver:~$ ${cmdText}\nExecuting command...\`\`\``);

                try {
                    const { stdout, stderr } = await execPromise(cmdText);
                    
                    // Gunakan stderr jika stdout kosong atau terjadi anomali non-fatal
                    const output = stdout || stderr;
                    const isOnline = output.trim().length > 0;
                    
                    let response = `nekonyaww@nekoserver:~$ tailscale status\n\n` +
                        `Status: ${isOnline ? "ONLINE" : "OFFLINE"}\n` +
                        `Server Info:\n${output.trim()}\n\n` +
                        `Usage:\n` +
                        `- ${ctx.used.prefix + ctx.used.command} device\n` +
                        `  Show connected devices\n\n` +
                        `nekonyaww@nekoserver:$`;
                        
                    return await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`${response}\`\`\``);

                } catch (execError) {
                    const errorOutput = execError.stdout || execError.stderr || execError.message;
                    return await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`nekonyaww@nekoserver:~$ tailscale status\nError: ${errorOutput.trim()}\nnekonyaww@nekoserver:~$\`\`\``);
                }
            }
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};