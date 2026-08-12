-- Site pictures were previously located by re-deriving a slug from
-- the project's NAME, both at upload time and at read time, with no
-- column actually recording which storage object belongs to which
-- project. Two projects with the same (or similarly-slugified) name
-- silently collided on the same storage object, and there was no way
-- to reference the picture once a project's name changed. Storing the
-- actual path decouples the two entirely - the upload gets a random,
-- always-unique name, and this column is the only thing that
-- connects it back to a project.
alter table public.projects add column if not exists site_picture_path text;
