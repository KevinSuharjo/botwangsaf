module.exports = {
    name: "gempa",
    aliases: ["gempabumi", "infogempa"],
    category: "tool",
    permissions: {
        coin: 10
    },
    code: async (ctx) => {
        try {
            const bmkgUrl = "https://data.bmkg.go.id";
            const result = (await axios.get(`${bmkgUrl}/DataMKG/TEWS/autogempa.json`)).data.Infogempa.gempa;

            await ctx.reply({
                image: {
                    url: `${bmkgUrl}/DataMKG/TEWS/${result.Shakemap}`
                },
                caption: `Region: ${result.Wilayah}\n` +
                    `Date: ${result.Tanggal}\n` +
                    `Potential: ${result.Potensi}\n` +
                    `Magnitude: ${result.Magnitude}\n` +
                    `Depth: ${result.Kedalaman}\n` +
                    `Coordinates: ${result.Coordinates}\n` +
                    `Felt: ${result.Dirasakan}`
            });
        } catch (error) {
            await tools.cmd.handleError(ctx, error, true);
        }
    }
};