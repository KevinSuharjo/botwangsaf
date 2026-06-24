module.exports = {
    name: "menu",
    aliases: ["allmenu", "help"],
    category: "main",
    code: async (ctx) => {
        try {
            const { cmd } = ctx.bot;
            const tag = {
                converter: "Converter",
                downloader: "Downloader",
                game: "Game",
                group: "Group",
                maker: "Maker",
                profile: "Profile",
                search: "Search",
                tool: "Tool",
                owner: "Owner",
                information: "Information",
                misc: "Miscellaneous"
            };

            const getCommands = (categories) => {
                const result = {};
                const allCmds = Array.from(cmd.values());

                categories.forEach(cat => {
                    const filtered = allCmds.filter(c => c.category === cat).map(c => ({
                        name: c.name,
                        permissions: c.permissions || {}
                    }));
                    if (filtered.length > 0) result[cat] = filtered;
                });
                return result;
            };

            const formatPerms = (perms) => {
                let format = "";
                if (perms.coin) format += "[Coin]";
                if (perms.group) format += "[Group]";
                if (perms.owner) format += "[Owner]";
                if (perms.premium) format += "[Premium]";
                if (perms.private) format += "[Private]";
                return format;
            };

            const input = ctx.args[0]?.toLowerCase();
            if (input || ctx.used.command === "allmenu") {
                const selectedCats = input === "all" || ctx.used.command === "allmenu" ? Object.keys(tag) : (tag[input] ? [input] : []);
                const commandsData = getCommands(selectedCats);

                if (Object.keys(commandsData).length === 0) {
                    return await ctx.reply("```" + "nekonyaww@nekoserver:~$\nMenu not found!\nnekonyaww@nekoserver:~$" + "```");
                }

                let text = `nekonyaww@nekoserver:~$./menu.sh ${input || "all"}\n`;
                for (const [key, list] of Object.entries(commandsData)) {
                    text += `--- ${tag[key] || key} ---\n`;
                    list.forEach(c => {
                        const perms = formatPerms(c.permissions);
                        text += `- ${ctx.used.prefix + c.name}${perms ? " " + perms : ""}\n`;
                    });
                    text += "\n";
                }
                text += `nekonyaww@nekoserver:~$`;

                await ctx.reply(`\`\`\`${text.trim()}\`\`\``);
            } else {
                let text = `nekonyaww@nekoserver:~$./menu.sh\n` +
                    `Hi! I am a WhatsApp bot named ${config.bot.name}, I am a cat bot Meow~, owned by ${config.owner.name}.\n\n` +
                    `Use the command \`${ctx.used.prefix + ctx.used.command} all\` to view all menus, or \`${ctx.used.prefix + ctx.used.command} [category_name]\` for a specific category.\n\n` +
                    `Available Categories:\n`;

                Object.keys(tag).forEach(cat => {
                    text += `- ${ctx.used.prefix + ctx.used.command} ${cat} (${tag[cat]})\n`;
                });
                
                text += `\nnekonyaww@nekoserver:~$`;

                await ctx.reply({
                    text: `\`\`\`${text}\`\`\``,
                    mentions: [ctx.sender.jid]
                });
            }
        } catch (error) {
            await tools.cmd.handleError(ctx, error);
        }
    }
};