import { useEffect, useState } from "react";
import { byteSize, errorCorrection } from "./assets/qr_arrays";
import "./App.css";

function App() {
  const [link, setLink] = useState("");
  const [version, setVersion] = useState(0);
  const [encoded, setEncoded] = useState<boolean[]>([]);
  const mode = [false, true, false, false];
  const counterIndecator: boolean[] = [];

  useEffect(() => {
    const encodedText = new TextEncoder().encode(link);
    const binaryStream = [...encodedText].map((char) => {
      const binary = [false, false, false, false, false, false, false, false];
      let bitIndex = 0;
      while (char > 0) {
        if (char & 1) {
          binary[bitIndex] = true;
        }
        bitIndex++;
        char = char >> 1;
      }
      return binary.reverse();
    });
    let version = 0;
    while (byteSize[version] < link.length) {
      version++;
    }
    version++;
    const dataCorrection = errorCorrection[version + "-H"];

    setEncoded(() => {
      const flatterBinary = [
        ...binaryStream,
        [false, false, false, false],
      ].flat();
      const padding = [
        [true, true, true, false, true, true, false, false],
        [false, false, false, true, false, false, false, true],
      ];
      const fill = [];
      while (
        fill.length * 8 + flatterBinary.length <
        dataCorrection.codeWordsCount * 8
      ) {
        if (fill.length % 2 == 0) {
          fill.push(padding[0]);
        } else {
          fill.push(padding[1]);
        }
      }
      return [...flatterBinary, ...fill].flat();
    });
    if (link.length > 1273) {
      return;
    }

    counterIndecator.splice(0, counterIndecator.length);
    if (link == "") {
      setVersion(0);
      return;
    }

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
