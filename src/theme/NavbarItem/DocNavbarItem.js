import React from 'react';
import DefaultNavbarItem from '@theme/NavbarItem/DefaultNavbarItem';
import {useActiveDocContext, useLayoutDoc} from '@docusaurus/plugin-content-docs/client';

// Contact and Papers share the documentation sidebar but belong to Community in the navbar.
export default function DocNavbarItem({docId, ...props}) {
  const doc = useLayoutDoc(docId);
  const {activeDoc} = useActiveDocContext();
  const community = ['Overview/Contact-us', 'Overview/Papers-Citing-JATOS'].includes(activeDoc?.id);
  return (
    <DefaultNavbarItem {...props} to={doc.path} isActive={() => !!activeDoc && !community} />
  );
}
