# Editing the site

Everything you read on the site lives in `app/content.ts`. Change the text between the quotes, save, and the site updates on the next deploy.

## Connect the contact form

The form is unconnected on purpose until you create a Formspree form. While `formspreeId` is empty, the form tells visitors it isn't connected yet and offers your LinkedIn instead.

1. Sign up free at formspree.io with the email address where you want messages, and create a form.
2. Copy the form ID: the last part of its address (for `https://formspree.io/f/abcdwxyz` it is `abcdwxyz`).
3. In `app/content.ts`, find `formspreeId: ""` and paste the ID between the quotes.

Once the ID is set, the browser tests switch from checking the "not connected" message to checking a real send and a failed send.

## Photos on the Beyond work page

1. Put photo files in `public/photos/` (JPG or WebP, about 1600 to 2000px on the long side).
2. In `app/content.ts`, find the `beyond` section.
3. For each frame, set `src` to the file name (for example `"/photos/harbour.jpg"`), a caption, and optionally the place and year.
4. Set `pick: true` on your favourites. They get circled on the contact sheet.

Frames are portrait by default. For a landscape photo, add `landscape: true` and it spans two frames. Strips hold six frames each.

## Replace the resume

Put the new PDF in `public/` named exactly `Jazmin-Buenaventura-Resume.pdf`. Leave your phone number and personal email off it, since anyone can download it.
