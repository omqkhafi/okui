"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";
import { SoundProvider } from "@/lib/okui/sound";

// A toast answers with the sound of its type when it arrives. An Alert is silent unless it is given
// `sound`, which is for one that appears after something a person did.
function Tones() {
  const toast = useToaster();
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => toast.success("Changes saved")}>
          Success
        </Button>
        <Button variant="secondary" onClick={() => toast.warning("Storage is almost full")}>
          Warning
        </Button>
        <Button variant="secondary" onClick={() => toast.error("Could not reach the server")}>
          Error
        </Button>
        <Button variant="secondary" onClick={() => setFailed(true)}>
          Show an alert
        </Button>
      </div>
      {failed ? (
        <Alert tone="destructive" sound dismissible onOpenChange={() => setFailed(false)}>
          <AlertTitle>Payment declined</AlertTitle>
          <AlertDescription>Check the card number and try again.</AlertDescription>
        </Alert>
      ) : null}
      <Toaster toaster={toast} />
    </div>
  );
}

export default function SoundsTonesExample() {
  return (
    <SoundProvider sounds={{ press: false }}>
      <Tones />
    </SoundProvider>
  );
}
