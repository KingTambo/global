import fs from "fs";
import https from "https";

const airports = JSON.parse(fs.readFileSync("public/data/airports.json", "utf8"));
const iataSet = new Set(airports.map((a) => a[0]).filter(Boolean));
const map = {};

function save() {
  fs.writeFileSync("public/data/iata-icao.json", JSON.stringify(map));
  console.log(`Mapped ${Object.keys(map).length} airports`);
}

https
  .get(
    "https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat",
    (res) => {
      let data = "";
      res.on("data", (c) => {
        data += c;
      });
      res.on("end", () => {
        for (const line of data.split("\n")) {
          const parts = line.split(",");
          if (parts.length < 6) continue;
          const iata = parts[4].replace(/"/g, "");
          const icao = parts[5].replace(/"/g, "");
          if (iata && iata !== "\\N" && icao && icao !== "\\N" && iataSet.has(iata)) {
            map[iata] = icao;
          }
        }
        save();
      });
    },
  )
  .on("error", () => {
    save();
  });
