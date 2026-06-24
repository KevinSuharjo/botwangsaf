module.exports = {
    name: "weather",
    aliases: ["cuaca"],
    category: "tool",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        const input = ctx.text;

        if (!input)
            return await ctx.reply(
                `${tools.msg.generateInstruction(["send"], ["text"])}\n` +
                tools.msg.generateCmdExample(ctx.used, "london")
            );

        try {
            const apiUrl = tools.api.createUrl("nexray", "/information/cuaca", {
                kota: input
            });
            const result = (await axios.get(apiUrl)).data.result.forecasts;

            const resultText = result.map(res =>
                `Time: ${res.waktu}\n` +
                `Weather: ${res.cuaca}\n` +
                `Temperature: ${res.suhu}\n` +
                `Humidity: ${res.kelembaban}\n` +
                `Wind Speed: ${res.kecepatan_angin}\n` +
                `Wind Direction: ${res.arah_angin}\n` +
                `Visibility: ${res.visibilitas}`
            ).join("\n\n");
            
            await ctx.reply(resultText.trim());
        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};