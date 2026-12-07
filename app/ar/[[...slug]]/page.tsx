// SPDX-License-Identifier: Apache-2.0
import {
  ContentRoute,
  contentMetadata,
  contentParams,
  type RouteProps,
} from "../../_components/content-route";

// Unknown paths render the localized not-found page inside the layout.
export const dynamicParams = true;

export const generateStaticParams = () => contentParams("ar");
export const generateMetadata = (props: RouteProps) => contentMetadata("ar", props);

export default function Page(props: RouteProps) {
  return <ContentRoute locale="ar" {...props} />;
}
