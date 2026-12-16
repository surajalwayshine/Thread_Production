import { useEffect } from "react";

const canonicalOrigin = "https://www.shaw.qzz.io";

const setMetaContent = (key, value, attribute = "name") => {
	let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
	if (!element) {
		element = document.createElement("meta");
		element.setAttribute(attribute, key);
		document.head.appendChild(element);
	}
	element.content = value;
};

const usePageMetadata = ({ title, description, noindex = false }) => {
	useEffect(() => {
		document.title = title;
		setMetaContent("description", description);
		setMetaContent("og:title", title, "property");
		setMetaContent("og:description", description, "property");
		setMetaContent("og:url", new URL(window.location.pathname, canonicalOrigin).href, "property");
		setMetaContent("robots", noindex ? "noindex,nofollow" : "index,follow");
	}, [title, description, noindex]);
};

export default usePageMetadata;
