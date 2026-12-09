// SPDX-License-Identifier: Apache-2.0
import { llmsLocale, plainText } from "../../_lib/llms";

export const dynamic = "force-static";

export const GET = () => plainText(llmsLocale("en"));
