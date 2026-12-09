// SPDX-License-Identifier: Apache-2.0
import { llmsIndex, plainText } from "../_lib/llms";

export const dynamic = "force-static";

export const GET = () => plainText(llmsIndex());
