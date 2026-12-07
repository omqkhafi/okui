// SPDX-License-Identifier: Apache-2.0
import {
  ContentRoute,
  contentMetadata,
  contentParams,
  type RouteProps,
} from "../../_components/content-route";

// Unknown paths render the localized not-found page inside the layout.
export const dynamicParams = true;

export const generateStaticParams = () => contentParams("en");
export const generateMetadata = (props: RouteProps) => contentMetadata("en", props);

export default function Page(props: RouteProps) {
  return <ContentRoute locale="en" {...props} />;
}
