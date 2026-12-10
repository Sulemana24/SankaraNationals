"use client";

import { use } from "react";
import { browser } from "react-dom";
import CompetitionDetailClient from "./CompetitionDetailClient";

export default function CompetitionPageWrapper() {
  use(browser());

  return <CompetitionDetailClient />;
}
