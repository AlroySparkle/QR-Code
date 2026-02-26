import { useEffect, useState } from "react";
import { byteSize, errorCorrection } from "./assets/qr_arrays";
import "./App.css";

function App() {
  const [link, setLink] = useState("");
  const [version, setVersion] = useState(0);
  const [encoded, setEncoded] = useState<Uint8Array>(
    new TextEncoder().encode(""),
  );
  const mode = [false, true, false, false];
  const counterIndecator: boolean[] = [];
  useEffect(() => {
    setEncoded(() => {
      return new TextEncoder().encode(link);
    });
    if (link.length > 1273) {
      return;
    }
    counterIndecator.splice(0, counterIndecator.length);

    if (link == "") {
      setVersion(0);
      return;
    }
    let version = 0;
    while (byteSize[version] < link.length) {
      version++;
    }
    version++;
    const dataCorrection = errorCorrection[version + "-H"];
    let indecatorLength;
    if (version <= 9) {
      indecatorLength = 8;
    } else {
      indecatorLength = 16;
    }
    while (indecatorLength > 0) {
      indecatorLength--;
      counterIndecator.push(false);
    }
    let index = 0;
    let length = link.length;
    while (length > 0) {
      if (length & 1) {
        counterIndecator[index] = true;
      }
      length = length >> 1;
      index++;
    }
    counterIndecator.reverse();
    console.log(counterIndecator);
    setVersion(version);
  }, [link]);
  return (
    <>
      <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
        QR Code type needed
      </div>
      <div>{`version ${version}`}</div>
      <div>{`encoded link: ${encoded}`}</div>
      <input
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
        }}
      />
    </>
  );
}

export default App;
