BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[Projects] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Projects_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Members] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [projectId] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Members_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Tasks] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [startDate] NVARCHAR(1000),
    [endDate] NVARCHAR(1000),
    [projectId] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Tasks_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Assignments] (
    [id] NVARCHAR(1000) NOT NULL,
    [taskId] NVARCHAR(1000) NOT NULL,
    [startDate] NVARCHAR(1000) NOT NULL,
    [endDate] NVARCHAR(1000) NOT NULL,
    [memberId] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Assignments_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[Members] ADD CONSTRAINT [Members_projectId_fkey] FOREIGN KEY ([projectId]) REFERENCES [dbo].[Projects]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Tasks] ADD CONSTRAINT [Tasks_projectId_fkey] FOREIGN KEY ([projectId]) REFERENCES [dbo].[Projects]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Assignments] ADD CONSTRAINT [Assignments_taskId_fkey] FOREIGN KEY ([taskId]) REFERENCES [dbo].[Tasks]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Assignments] ADD CONSTRAINT [Assignments_memberId_fkey] FOREIGN KEY ([memberId]) REFERENCES [dbo].[Members]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
