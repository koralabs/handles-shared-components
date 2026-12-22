import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import CustomInput from "../../src/components/CustomInput";

function Fixture() {
  const [controlled, setControlled] = useState("draft");
  const [hold, setHold] = useState(false);
  const [bound, setBound] = useState(true);
  const [seen, setSeen] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [observed, setObserved] = useState("");

  return <>
    <label htmlFor="controlled">Controlled caption</label>
    <CustomInput id="controlled" value={bound ? controlled : undefined} onChange={(event) => {
      setSeen(event.target.value);
      if (!hold) setControlled(event.target.value);
    }} />
    <button onClick={() => { setControlled(""); setHold(true); }}>Hold caption empty</button>
    <button onClick={() => setBound(false)}>Edit caption locally</button>
    <output aria-label="Parent received">{seen}</output>
    <form onSubmit={(event) => {
      event.preventDefault();
      setSubmitted(String(new FormData(event.currentTarget).get("note")));
    }}>
      <label htmlFor="local">Local note</label>
      <CustomInput id="local" name="note" />
      <button>Read local note</button>
      <output aria-label="Local form value">{submitted}</output>
    </form>
    <label htmlFor="observed">Observed local search</label>
    <CustomInput id="observed" onChange={(event) => setObserved(event.target.value)} />
    <output aria-label="Search observed">{observed}</output>
  </>;
}

createRoot(document.getElementById("root")!).render(<Fixture />);
