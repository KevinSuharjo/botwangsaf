const { exec } = require("child_process");
const { promisify } = require("util");
const execPromise = promisify(exec);

module.exports = {
    name: "ping",
    aliases: ["p"],
    category: "information",
    code: async (ctx) => {
        try {
            // Jika ada argumen gunakan itu, kalau kosong default ke 8.8.8.8
            const target = ctx.args[0] || "8.8.8.8";
            
            // Validasi input dasar untuk mencegah command injection berbahaya
            if (/[|&;$><`\s]/.test(ctx.args[0])) {
                return await ctx.reply("Invalid host/IP address format!");
            }

            // Kirim status awal kalau proses sedang berjalan
            const loadingMsg = await ctx.reply(`kepin@nekoserver:~$ ping -c 4 ${target}\nPING ${target} ...`);

            try {
                // Eksekusi command ping sebanyak 4 kali (-c 4)
                const { stdout, stderr } = await execPromise(`ping -c 4 ${target}`);
                
                const output = stdout || stderr;
                const finalFormat = `kepin@nekoserver:~$ ping -c 4 ${target}\n${output}\nkepin@nekoserver:~$`;
                
                // Edit pesan awal dengan output terminal dibungkus monospace
                await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`${finalFormat}\`\`\``);
            } catch (execError) {
                // Tangani jika host tidak ditemukan atau RTO/unreachable
                const errorOutput = execError.stdout || execError.stderr || execError.message;
                const errorFormat = `kepin@nekoserver:~$ ping -c 4 ${target}\n${errorOutput}\nkepin@nekoserver:~$`;
                
                await ctx.editMessage(ctx.id, loadingMsg.key, `\`\`\`${errorFormat}\`\`\``);
            }
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};